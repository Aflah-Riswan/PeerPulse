import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { ITransactionRunner } from "../../interfaces/repositories/transaction-runner.interface.js";
import type { IAcceptSessionProposalUseCase } from "../../interfaces/use-cases/accept-session-proposal.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  AcceptSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";
import { syncListingToSearchSafe } from "../skill-listings/skill-listing-filter.helper.js";
import { computeEndTime, inferTimeSlot } from "./session-schedule.helper.js";

const RESTRICTED_MODERATION_STATUSES = new Set(["suspended", "banned"]);

export class AcceptSessionProposalUseCase implements IAcceptSessionProposalUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly transactionRunner: ITransactionRunner,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: AcceptSessionInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session proposal not found", 404);
    }

    if (existing.status !== "pending") {
      throw new AppError("Only pending session proposals can be accepted", 400);
    }

    const expectedResponderId =
      existing.initiatedBy === "student" ? existing.mentorId : existing.studentId;
    if (expectedResponderId !== input.userId) {
      throw new AppError(
        existing.initiatedBy === "student"
          ? "Only the mentor can accept this booking request"
          : "Only the student can accept this teaching offer",
        403
      );
    }

    const responderProfile = await this.userDirectoryGateway.getUserById(input.userId);
    if (RESTRICTED_MODERATION_STATUSES.has(responderProfile.moderationStatus)) {
      throw new AppError("Your account is currently restricted from scheduling sessions", 403);
    }

    const scheduledDate = input.scheduledDate ?? existing.scheduledDate;
    const startTime = input.startTime ?? existing.startTime;
    const durationMinutes = input.durationMinutes ?? existing.durationMinutes;
    const endTime = computeEndTime(startTime, durationMinutes);
    const timeSlot = inferTimeSlot(startTime, input.timeSlot ?? existing.timeSlot);
    const trimmedNote = input.note?.trim();

    let matchedListing: SkillListingEntity | null = null;

    const updatedSession = await this.transactionRunner.run(async (tx) => {
      const conflicts = await this.sessionRepository.findConflictingSessions(
        [existing.studentId, existing.mentorId],
        scheduledDate,
        startTime,
        endTime,
        existing.id,
        tx
      );
      if (conflicts.length > 0) {
        throw new AppError("This time slot overlaps with another confirmed session", 409);
      }

      const noteUpdate = trimmedNote
        ? existing.initiatedBy === "student"
          ? { sessionNotes: trimmedNote }
          : { studentNote: trimmedNote }
        : {};

      const updated = await this.sessionRepository.updateById(
        existing.id,
        {
          status: "scheduled",
          scheduledDate,
          timeSlot,
          startTime,
          endTime,
          durationMinutes,
          ...noteUpdate
        },
        tx
      );

      if (!updated) {
        throw new AppError("Session proposal not found", 404);
      }

      if (existing.listingId) {
        const listing = await this.skillListingRepository.findById(existing.listingId, tx);
        if (listing && listing.type === "learn" && listing.status === "open") {
          matchedListing = await this.skillListingRepository.updateById(
            listing.id,
            { status: "matched" },
            tx
          );

          const otherPendingOffers = await this.sessionRepository.findMany(
            {
              listingId: listing.id,
              status: "pending",
              id: { not: existing.id }
            },
            undefined,
            tx
          );

          await Promise.all(
            otherPendingOffers.map((offer) =>
              this.sessionRepository.updateById(
                offer.id,
                {
                  status: "rejected",
                  rejectionReason: "Another mentor offer was selected for this learning request."
                },
                tx
              )
            )
          );
        }
      }

      return updated;
    });

    if (matchedListing) {
      await syncListingToSearchSafe(matchedListing, this.skillListingSearchGateway);
    }

    return toSessionProposalDetails(updatedSession);
  }
}
