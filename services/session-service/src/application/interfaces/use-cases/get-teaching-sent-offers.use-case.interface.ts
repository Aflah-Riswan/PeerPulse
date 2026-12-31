import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";

export interface IGetTeachingSentOffersUseCase {
  execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult>;
}
