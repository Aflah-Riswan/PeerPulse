import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IDeleteMyRequestUseCase } from "../../interfaces/use-cases/delete-my-request.use-case.interface.js";
import type {
  DeleteMyRequestInput,
  DeleteMyRequestResult
} from "../../types/my-learnings.types.js";
import { getOwnedLearningRequest } from "./learning-request.helper.js";

export class DeleteMyRequestUseCase implements IDeleteMyRequestUseCase {
  constructor(private readonly skillListingRepository: ISkillListingRepository) {}

  async execute(input: DeleteMyRequestInput): Promise<DeleteMyRequestResult> {
    const existing = await getOwnedLearningRequest(
      input.listingId,
      input.userId,
      "delete",
      this.skillListingRepository
    );

    const deleted = await this.skillListingRepository.deleteById(existing.id);
    if (!deleted) {
      throw new AppError("Learning request not found", 404);
    }

    return { id: deleted.id };
  }
}
