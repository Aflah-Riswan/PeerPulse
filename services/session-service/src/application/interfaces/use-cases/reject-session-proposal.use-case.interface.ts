import type {
  RejectSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface IRejectSessionProposalUseCase {
  execute(input: RejectSessionInput): Promise<SessionProposalDetails>;
}
