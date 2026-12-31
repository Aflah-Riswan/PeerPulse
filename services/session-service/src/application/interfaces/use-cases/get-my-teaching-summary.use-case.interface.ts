import type { MyTeachingSummary } from "../../types/my-teachings.types.js";

export interface IGetMyTeachingSummaryUseCase {
  execute(userId: string): Promise<MyTeachingSummary>;
}
