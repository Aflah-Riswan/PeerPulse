import type {
  AcceptSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface IAcceptSessionProposalUseCase {
  execute(input: AcceptSessionInput): Promise<SessionProposalDetails>;
}
