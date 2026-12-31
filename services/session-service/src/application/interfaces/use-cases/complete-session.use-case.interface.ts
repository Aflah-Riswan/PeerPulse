import type {
  CompleteSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface ICompleteSessionUseCase {
  execute(input: CompleteSessionInput): Promise<SessionProposalDetails>;
}
