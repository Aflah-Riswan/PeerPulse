import type { DeleteSkillCategoryResult } from "../../types/skill-category.types.js";

export interface IDeleteSkillCategoryUseCase {
  execute(categoryId: string): Promise<DeleteSkillCategoryResult>;
}
