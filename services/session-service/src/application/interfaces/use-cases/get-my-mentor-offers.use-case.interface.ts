import type { GetMySessionsQuery, MySessionsListResult } from "../../types/my-learnings.types.js";

export interface IGetMyMentorOffersUseCase {
  execute(query: GetMySessionsQuery): Promise<MySessionsListResult>;
}
