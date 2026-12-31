import type { OfferTeachInput, SessionProposalDetails } from "../../types/session-booking.types.js";

export interface IOfferToTeachUseCase {
  execute(input: OfferTeachInput): Promise<SessionProposalDetails>;
}
