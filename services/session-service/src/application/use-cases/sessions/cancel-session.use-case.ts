import { AppError } from "../../../errors/app.error.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ICancelSessionUseCase } from "../../interfaces/use-cases/cancel-session.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  CancelSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export class CancelSessionUseCase implements ICancelSessionUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(input: CancelSessionInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.status !== "pending" && existing.status !== "scheduled") {
      throw new AppError("Only pending or scheduled sessions can be cancelled", 400);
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
    const updated = await this.sessionRepository.updateById(existing.id, {
      status: "cancelled",
      ...(cleanReason ? { rejectionReason: cleanReason } : {})
    });

    if (!updated) {
      throw new AppError("Session not found", 404);
    }

    return toSessionProposalDetails(updated);
  }
}
