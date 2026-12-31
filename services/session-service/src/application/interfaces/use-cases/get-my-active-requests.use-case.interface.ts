import type { GetMyRequestsQuery, MyRequestsListResult } from "../../types/my-learnings.types.js";

export interface IGetMyActiveRequestsUseCase {
  execute(query: GetMyRequestsQuery): Promise<MyRequestsListResult>;
}
