import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";

export interface IGetTeachingUpcomingClassesUseCase {
  execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult>;
}
