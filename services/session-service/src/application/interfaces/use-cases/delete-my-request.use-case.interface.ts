import type {
  DeleteMyRequestInput,
  DeleteMyRequestResult
} from "../../types/my-learnings.types.js";

export interface IDeleteMyRequestUseCase {
  execute(input: DeleteMyRequestInput): Promise<DeleteMyRequestResult>;
}
