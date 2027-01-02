import type { Prisma } from "@prisma/client";
import type { AssignedAiTopic } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IAssignAiInterviewUseCase } from "../../interfaces/use-cases/assign-ai-interview.use-case.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type {
  AssignAiInterviewInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

const MAX_AI_ASSIGNMENTS_PER_SESSION = 5;

export class AssignAiInterviewUseCase implements IAssignAiInterviewUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(input: AssignAiInterviewInput): Promise<SessionProposalDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.mentorId !== input.mentorId) {
      throw new AppError("Only the session mentor can assign an AI interview to the student", 403);
    }

    if (existing.status !== "completed") {
      throw new AppError("AI interviews can only be assigned after the session is completed", 400);
    }

    const cleanTopic = input.topic.trim();
    const cleanNote = input.mentorNote?.trim();
    const currentAssignments = Array.isArray(existing.assignedAiTopics)
      ? existing.assignedAiTopics
      : [];

    if (currentAssignments.length >= MAX_AI_ASSIGNMENTS_PER_SESSION) {
      throw new AppError(
        `Maximum of ${MAX_AI_ASSIGNMENTS_PER_SESSION} AI interviews can be assigned per session`,
        400
      );
    }

    if (
      currentAssignments.some(
        (item) => item.topic.trim().toLowerCase() === cleanTopic.toLowerCase()
      )
    ) {
      throw new AppError(`AI interview for "${cleanTopic}" is already assigned`, 409);
    }

    const nextAssignment: AssignedAiTopic = {
      topic: cleanTopic,
      difficulty: input.difficulty,
      durationMinutes: input.durationMinutes,
      ...(cleanNote ? { mentorNote: cleanNote } : {}),
      assignedAt: new Date().toISOString()
    };

    const nextTopics = [...currentAssignments, nextAssignment];
    const updated = await this.sessionRepository.updateById(existing.id, {
      assignedAiTopics: nextTopics as unknown as Prisma.InputJsonValue
    });

    if (!updated) {
      throw new AppError("Session not found", 404);
    }

    return toSessionProposalDetails(updated);
  }
}
