import type {
  ReportSessionAbuseInput,
  SessionDisputeDetails
} from "../../types/session-booking.types.js";

export interface IReportSessionAbuseUseCase {
  execute(input: ReportSessionAbuseInput): Promise<SessionDisputeDetails>;
}
