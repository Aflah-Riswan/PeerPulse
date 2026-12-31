import type {
  CancelSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface ICancelSessionUseCase {
  execute(input: CancelSessionInput): Promise<SessionProposalDetails>;
}
