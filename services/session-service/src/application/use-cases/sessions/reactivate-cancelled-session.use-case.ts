import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type { SessionInitiator } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { ITransactionRunner } from "../../interfaces/repositories/transaction-runner.interface.js";
import type { IReactivateCancelledSessionUseCase } from "../../interfaces/use-cases/reactivate-cancelled-session.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  ReactivateSessionInput,
  ReactivateSessionResult
} from "../../types/session-booking.types.js";
import { syncListingToSearchSafe } from "../skill-listings/skill-listing-filter.helper.js";
import { computeEndTime, inferTimeSlot } from "./session-schedule.helper.js";

const RESTRICTED_MODERATION_STATUSES = new Set(["suspended", "banned"]);

export class ReactivateCancelledSessionUseCase implements IReactivateCancelledSessionUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly transactionRunner: ITransactionRunner,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: ReactivateSessionInput): Promise<ReactivateSessionResult> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.status !== "cancelled") {
      throw new AppError("Only cancelled sessions can be reactivated", 400);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to reactivate this session", 403);
    }

    const actorProfile = await this.userDirectoryGateway.getUserById(input.userId);
    if (RESTRICTED_MODERATION_STATUSES.has(actorProfile.moderationStatus)) {
      throw new AppError("Your account is currently restricted from scheduling sessions", 403);
    }

    const listing = existing.listingId
      ? await this.skillListingRepository.findById(existing.listingId)
      : null;

    if (input.mode === "reopen_listing") {
      return this.reopenLearningRequest(existing, listing, input.userId);
    }

    return this.rescheduleCancelledSession(existing, listing, input);
  }

  private async reopenLearningRequest(
    existing: SessionEntity,
    listing: SkillListingEntity | null,
    userId: string
  ): Promise<ReactivateSessionResult> {
    if (existing.studentId !== userId) {
      throw new AppError("Only the student can reactivate the learning request", 403);
    }

    if (!listing || listing.type !== "learn" || listing.userId !== userId) {
      throw new AppError("No linked learning request found for this session", 400);
    }

    if (listing.status === "taken_down") {
      throw new AppError(
        "This learning request was taken down by moderation and cannot be changed",
        403
      );
    }

    if (listing.status === "completed") {
      throw new AppError("Cannot reactivate a learning request that is already completed", 400);
    }

    if (listing.status === "matched") {
      const hasOtherActiveSession = await this.sessionRepository.exists({
        listingId: listing.id,
        id: { not: existing.id },
        status: { in: ["scheduled", "live"] }
      });
      if (hasOtherActiveSession) {
        throw new AppError(
          "Cannot reactivate while another scheduled or live session is active",
          400
        );
      }
    }

    let reopenedListing: SkillListingEntity | null = null;
    const updatedSession = await this.transactionRunner.run(async (tx) => {
      if (listing.status !== "open") {
        reopenedListing = await this.skillListingRepository.updateById(
          listing.id,
          { status: "open" },
          tx
        );
      }

      const dismissed = await this.sessionRepository.updateById(
        existing.id,
        { dismissedByStudent: true },
        tx
      );
      if (!dismissed) {
        throw new AppError("Session not found", 404);
      }
      return dismissed;
    });

    if (reopenedListing) {
      await syncListingToSearchSafe(reopenedListing, this.skillListingSearchGateway);
    }

    return {
      mode: "reopen_listing",
      session: toSessionProposalDetails(updatedSession),
      listingStatus: (reopenedListing as SkillListingEntity | null)?.status ?? listing.status
    };
  }

  private async rescheduleCancelledSession(
    existing: SessionEntity,
    listing: SkillListingEntity | null,
    input: ReactivateSessionInput
  ): Promise<ReactivateSessionResult> {
    const peerId = existing.studentId === input.userId ? existing.mentorId : existing.studentId;
    const peerProfile = await this.userDirectoryGateway.getUserById(peerId);
    if (RESTRICTED_MODERATION_STATUSES.has(peerProfile.moderationStatus)) {
      throw new AppError("The other participant is currently unavailable", 400);
    }

    if (listing) {
      if (listing.status === "taken_down" || listing.status === "completed") {
        throw new AppError("The linked skill listing is no longer available", 400);
      }

      if (listing.type === "learn" && listing.status === "matched") {
        const hasOtherActiveSession = await this.sessionRepository.exists({
          listingId: listing.id,
          id: { not: existing.id },
          status: { in: ["scheduled", "live"] }
        });
        if (hasOtherActiveSession) {
          throw new AppError(
            "This learning request already has another active scheduled session",
            400
          );
        }
      }

      const actorFilter =
        existing.studentId === input.userId
          ? { studentId: input.userId }
          : { mentorId: input.userId };
      const duplicateActive = await this.sessionRepository.exists({
        listingId: listing.id,
        id: { not: existing.id },
        ...actorFilter,
        status: { in: ["pending", "scheduled", "live"] }
      });
      if (duplicateActive) {
        throw new AppError("You already have an active or pending session for this listing", 409);
      }
    }

    const scheduledDate = input.scheduledDate ?? existing.scheduledDate;
    const startTime = input.startTime ?? existing.startTime;
    const durationMinutes = input.durationMinutes ?? existing.durationMinutes;
    const endTime = computeEndTime(startTime, durationMinutes);
    const timeSlot = inferTimeSlot(startTime, input.timeSlot ?? existing.timeSlot);

    const conflicts = await this.sessionRepository.findConflictingSessions(
      [input.userId],
      scheduledDate,
      startTime,
      endTime,
      existing.id
    );
    if (conflicts.length > 0) {
      throw new AppError(
        "You already have another scheduled session overlapping this time slot",
        409
      );
    }

    const actorRole: SessionInitiator = existing.studentId === input.userId ? "student" : "mentor";
    const cleanNote = input.note?.trim();
    const noteUpdate = cleanNote
      ? actorRole === "student"
        ? { studentNote: cleanNote }
        : { sessionNotes: cleanNote }
      : {};

    const updated = await this.sessionRepository.updateById(existing.id, {
      status: "pending",
      initiatedBy: actorRole,
      cancelledBy: null,
      rejectionReason: null,
      dismissedByStudent: false,
      dismissedByMentor: false,
      scheduledDate,
      timeSlot,
      startTime,
      endTime,
      durationMinutes,
      ...noteUpdate
    });

    if (!updated) {
      throw new AppError("Session not found", 404);
    }

    return {
      mode: "reschedule_session",
      session: toSessionProposalDetails(updated),
      listingStatus: listing?.status ?? null
    };
  }
}
