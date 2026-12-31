import { AppError } from "../../../errors/app.error.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IRejectSessionProposalUseCase } from "../../interfaces/use-cases/reject-session-proposal.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  RejectSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export class RejectSessionProposalUseCase implements IRejectSessionProposalUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(input: RejectSessionInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session proposal not found", 404);
    }

    if (existing.status !== "pending") {
      throw new AppError("Only pending session proposals can be rejected", 400);
    }

    const expectedResponderId =
      existing.initiatedBy === "student" ? existing.mentorId : existing.studentId;
    if (expectedResponderId !== input.userId) {
      throw new AppError(
        existing.initiatedBy === "student"
          ? "Only the mentor can reject this booking request"
          : "Only the student can decline this teaching offer",
        403
      );
    }

    const updated = await this.sessionRepository.updateById(existing.id, {
      status: "rejected",
      rejectionReason: input.reason.trim()
    });

    if (!updated) {
      throw new AppError("Session proposal not found", 404);
    }

    return toSessionProposalDetails(updated);
  }
}
