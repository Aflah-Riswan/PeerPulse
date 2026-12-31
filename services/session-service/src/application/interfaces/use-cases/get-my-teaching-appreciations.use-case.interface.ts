import type {
  GetAppreciationsQuery,
  TeachingAppreciationsListResult
} from "../../types/my-teachings.types.js";

export interface IGetMyTeachingAppreciationsUseCase {
  execute(query: GetAppreciationsQuery): Promise<TeachingAppreciationsListResult>;
}
