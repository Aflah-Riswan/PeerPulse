import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";

export interface IGetTeachingPastSessionsUseCase {
  execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult>;
}
