import type { MyLearningSummary } from "../../types/my-learnings.types.js";

export interface IGetMyLearningSummaryUseCase {
  execute(userId: string): Promise<MyLearningSummary>;
}
