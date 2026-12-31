import type { GetMySessionsQuery, MySessionsListResult } from "../../types/my-learnings.types.js";

export interface IGetMyPastSessionsUseCase {
  execute(query: GetMySessionsQuery): Promise<MySessionsListResult>;
}
