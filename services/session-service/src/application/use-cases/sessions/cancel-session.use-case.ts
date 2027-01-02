import type { SessionInitiator } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { ICancelSessionUseCase } from "../../interfaces/use-cases/cancel-session.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  CancelSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";
import { syncListingToSearchSafe } from "../skill-listings/skill-listing-filter.helper.js";

export class CancelSessionUseCase implements ICancelSessionUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly skillListingRepository?: ISkillListingRepository,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: CancelSessionInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (
      existing.status !== "pending" &&
      existing.status !== "scheduled" &&
      existing.status !== "live"
    ) {
      throw new AppError("Only pending, scheduled, or live sessions can be cancelled", 400);
    }

    if (existing.status === "pending") {
      const initiatorId =
        existing.initiatedBy === "student" ? existing.studentId : existing.mentorId;
      if (initiatorId !== input.userId) {
        throw new AppError("Only the sender can withdraw a pending session proposal", 403);
      }
    } else if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to cancel this session", 403);
    }

    const cleanReason = input.reason?.trim();
    const cancelledBy: SessionInitiator =
      existing.studentId === input.userId ? "student" : "mentor";
    const updated = await this.sessionRepository.updateById(existing.id, {
      status: "cancelled",
      cancelledBy,
      ...(cleanReason ? { rejectionReason: cleanReason } : {})
    });

    if (!updated) {
      throw new AppError("Session not found", 404);
    }

    if (
      (existing.status === "scheduled" || existing.status === "live") &&
      existing.listingId &&
      this.skillListingRepository
    ) {
      const listing = await this.skillListingRepository.findById(existing.listingId);
      if (listing && listing.type === "learn" && listing.status === "matched") {
        const hasOtherActiveSession = await this.sessionRepository.exists({
          listingId: listing.id,
          id: { not: existing.id },
          status: { in: ["scheduled", "live"] }
        });

        if (!hasOtherActiveSession) {
          const paused = await this.skillListingRepository.updateById(listing.id, {
            status: "closed"
          });
          if (paused) {
            await syncListingToSearchSafe(paused, this.skillListingSearchGateway);
          }
        }
      }
    }

    return toSessionProposalDetails(updated);
  }
}
