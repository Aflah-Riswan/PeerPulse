import type {
  AssignAiInterviewInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface IAssignAiInterviewUseCase {
  execute(input: AssignAiInterviewInput): Promise<SessionProposalDetails>;
}
