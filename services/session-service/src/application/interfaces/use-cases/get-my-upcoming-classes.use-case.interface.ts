import type { GetMySessionsQuery, MySessionsListResult } from "../../types/my-learnings.types.js";

export interface IGetMyUpcomingClassesUseCase {
  execute(query: GetMySessionsQuery): Promise<MySessionsListResult>;
}
