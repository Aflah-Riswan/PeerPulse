import type {
  SessionReviewDetails,
  SubmitSessionReviewInput
} from "../../types/session-booking.types.js";

export interface ISubmitSessionReviewUseCase {
  execute(input: SubmitSessionReviewInput): Promise<SessionReviewDetails>;
}
