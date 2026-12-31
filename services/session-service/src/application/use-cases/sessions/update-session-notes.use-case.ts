import { AppError } from "../../../errors/app.error.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IUpdateSessionNotesUseCase } from "../../interfaces/use-cases/update-session-notes.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  SessionProposalDetails,
  UpdateSessionNotesInput
} from "../../types/session-booking.types.js";

const ALLOWED_NOTE_STATUSES = new Set(["scheduled", "live", "completed"]);

export class UpdateSessionNotesUseCase implements IUpdateSessionNotesUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(input: UpdateSessionNotesInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to update notes for this session", 403);
    }

    if (!ALLOWED_NOTE_STATUSES.has(existing.status)) {
      throw new AppError(
        "Session notes can only be updated for scheduled, live, or completed sessions",
        400
      );
    }

    const updated = await this.sessionRepository.updateById(existing.id, {
      sessionNotes: input.sessionNotes.trim()
    });

    if (!updated) {
      throw new AppError("Session not found", 404);
    }

    return toSessionProposalDetails(updated);
  }
}
