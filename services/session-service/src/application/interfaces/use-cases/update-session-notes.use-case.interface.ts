import type {
  SessionProposalDetails,
  UpdateSessionNotesInput
} from "../../types/session-booking.types.js";

export interface IUpdateSessionNotesUseCase {
  execute(input: UpdateSessionNotesInput): Promise<SessionProposalDetails>;
}
