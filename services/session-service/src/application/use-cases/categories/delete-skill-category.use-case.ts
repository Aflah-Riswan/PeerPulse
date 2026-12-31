import { AppError } from "../../../errors/app.error.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { IDeleteSkillCategoryUseCase } from "../../interfaces/use-cases/delete-skill-category.use-case.interface.js";
import type { DeleteSkillCategoryResult } from "../../types/skill-category.types.js";

export class DeleteSkillCategoryUseCase implements IDeleteSkillCategoryUseCase {
  constructor(private readonly skillCategoryRepository: ISkillCategoryRepository) {}

  async execute(categoryId: string): Promise<DeleteSkillCategoryResult> {
    const deleted = await this.skillCategoryRepository.deleteById(categoryId);
    if (!deleted) {
      throw new AppError("Category not found", 404);
    }

    return { id: deleted.id };
  }
}
