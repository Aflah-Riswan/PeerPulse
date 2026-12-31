import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { IGetSkillCategoriesUseCase } from "../../interfaces/use-cases/get-skill-categories.use-case.interface.js";
import { toSkillCategoryItem } from "../../mappers/skill-category.mapper.js";
import type {
  GetSkillCategoriesInput,
  SkillCategoryItem
} from "../../types/skill-category.types.js";

export class GetSkillCategoriesUseCase implements IGetSkillCategoriesUseCase {
  constructor(private readonly skillCategoryRepository: ISkillCategoryRepository) {}

  async execute(input: GetSkillCategoriesInput): Promise<SkillCategoryItem[]> {
    const filter = input.includeInactive ? undefined : { status: "active" as const };
    const categories = await this.skillCategoryRepository.findMany(filter, {
      sort: { name: "asc" }
    });
    return categories.map(toSkillCategoryItem);
  }
}
