import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";

export interface IGetTeachingStudentRequestsUseCase {
  execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult>;
}
