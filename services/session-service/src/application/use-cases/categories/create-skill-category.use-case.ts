import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ICreateSkillCategoryUseCase } from "../../interfaces/use-cases/create-skill-category.use-case.interface.js";
import { toSkillCategoryItem } from "../../mappers/skill-category.mapper.js";
import type {
  CreateSkillCategoryInput,
  SkillCategoryItem
} from "../../types/skill-category.types.js";
import { resolveActiveCategory } from "./skill-category.helper.js";

export class CreateSkillCategoryUseCase implements ICreateSkillCategoryUseCase {
  constructor(private readonly skillCategoryRepository: ISkillCategoryRepository) {}

  async execute(input: CreateSkillCategoryInput): Promise<SkillCategoryItem> {
    const category = await resolveActiveCategory(
      input.name,
      input.description,
      input.userId,
      input.role,
      input.role === "admin",
      this.skillCategoryRepository
    );

    return toSkillCategoryItem(category);
  }
}
