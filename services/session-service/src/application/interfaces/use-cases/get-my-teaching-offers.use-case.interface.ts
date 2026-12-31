import type { GetMyOffersQuery, MyOffersListResult } from "../../types/my-teachings.types.js";

export interface IGetMyTeachingOffersUseCase {
  execute(query: GetMyOffersQuery): Promise<MyOffersListResult>;
}
