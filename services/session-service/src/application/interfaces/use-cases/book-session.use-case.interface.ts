import type {
  BookSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";

export interface IBookSessionUseCase {
  execute(input: BookSessionInput): Promise<SessionProposalDetails>;
}
