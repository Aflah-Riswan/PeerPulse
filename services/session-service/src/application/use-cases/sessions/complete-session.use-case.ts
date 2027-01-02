import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { ITransactionRunner } from "../../interfaces/repositories/transaction-runner.interface.js";
import type { ICompleteSessionUseCase } from "../../interfaces/use-cases/complete-session.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  CompleteSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";
import { syncListingToSearchSafe } from "../skill-listings/skill-listing-filter.helper.js";
import { getSessionCompletionWindow } from "./live-room-window.helper.js";

export class CompleteSessionUseCase implements ICompleteSessionUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly transactionRunner: ITransactionRunner,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: CompleteSessionInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to complete this session", 403);
    }

    if (existing.status !== "scheduled" && existing.status !== "live") {
      throw new AppError("Only scheduled or live sessions can be marked as completed", 400);
    }

    const completionWindow = getSessionCompletionWindow(existing);
    if (!completionWindow.canCompleteNow) {
      throw new AppError(
        completionWindow.endsAt
          ? `Session can only be marked as completed after its scheduled end time (${existing.scheduledDate} ${existing.endTime})`
          : "Session schedule end time is invalid",
        400
      );
    }

    const cleanNotes = input.sessionNotes?.trim();
    const cleanRecordingUrl = input.recordingUrl?.trim();
    const now = new Date();
    let completedListing: SkillListingEntity | null = null;

    const updatedSession = await this.transactionRunner.run(async (tx) => {
      const updated = await this.sessionRepository.updateById(
        existing.id,
        {
          status: "completed",
          actualStartedAt: existing.actualStartedAt ?? now,
          actualEndedAt: now,
          ...(cleanNotes ? { sessionNotes: cleanNotes } : {}),
          ...(cleanRecordingUrl ? { recordingUrl: cleanRecordingUrl } : {})
        },
        tx
      );

      if (!updated) {
        throw new AppError("Session not found", 404);
      }

      if (existing.listingId) {
        const listing = await this.skillListingRepository.findById(existing.listingId, tx);
        if (
          listing &&
          listing.type === "learn" &&
          (listing.status === "matched" || listing.status === "open")
        ) {
          completedListing = await this.skillListingRepository.updateById(
            listing.id,
            { status: "completed" },
            tx
          );
        }
      }

      return updated;
    });

    if (completedListing) {
      await syncListingToSearchSafe(completedListing, this.skillListingSearchGateway);
    }

    const statResults = await Promise.allSettled([
      this.userDirectoryGateway.updateUserSessionStats({
        userId: existing.mentorId,
        incrementSessionsCompleted: true,
        reputationDelta: 25
      }),
      this.userDirectoryGateway.updateUserSessionStats({
        userId: existing.studentId,
        incrementSessionsCompleted: true,
        reputationDelta: 10
      })
    ]);

    for (const res of statResults) {
      if (res.status === "rejected") {
        console.warn("Failed to sync completed session stats via gRPC:", res.reason);
      }
    }

    return toSessionProposalDetails(updatedSession);
  }
}
