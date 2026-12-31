import type {
  ReactivateSessionInput,
  ReactivateSessionResult
} from "../../types/session-booking.types.js";

export interface IReactivateCancelledSessionUseCase {
  execute(input: ReactivateSessionInput): Promise<ReactivateSessionResult>;
}
