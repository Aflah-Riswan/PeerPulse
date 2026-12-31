import type { DeleteMyOfferInput, DeleteMyOfferResult } from "../../types/my-teachings.types.js";

export interface IDeleteMyTeachingOfferUseCase {
  execute(input: DeleteMyOfferInput): Promise<DeleteMyOfferResult>;
}
