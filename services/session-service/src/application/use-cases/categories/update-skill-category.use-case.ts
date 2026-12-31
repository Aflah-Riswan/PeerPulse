import { AppError } from "../../../errors/app.error.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { IUpdateSkillCategoryUseCase } from "../../interfaces/use-cases/update-skill-category.use-case.interface.js";
import { toCategorySlug, toSkillCategoryItem } from "../../mappers/skill-category.mapper.js";
import type {
  SkillCategoryItem,
  UpdateSkillCategoryInput
} from "../../types/skill-category.types.js";

export class UpdateSkillCategoryUseCase implements IUpdateSkillCategoryUseCase {
  constructor(private readonly skillCategoryRepository: ISkillCategoryRepository) {}

  async execute(input: UpdateSkillCategoryInput): Promise<SkillCategoryItem> {
    const existing = await this.skillCategoryRepository.findById(input.categoryId);
    if (!existing) {
      throw new AppError("Category not found", 404);
    }

    let nextName: string | undefined;
    let nextSlug: string | undefined;

    if (input.name !== undefined) {
      const cleanName = input.name.trim();
      const slug = toCategorySlug(cleanName);
      const duplicate = await this.skillCategoryRepository.findByNameOrSlug(cleanName, slug);
      if (duplicate && duplicate.id !== existing.id) {
        throw new AppError("Another category with this name already exists", 409);
      }
      nextName = cleanName;
      nextSlug = slug;
    }

    const updated = await this.skillCategoryRepository.updateById(existing.id, {
      ...(nextName !== undefined ? { name: nextName, slug: nextSlug } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.status !== undefined ? { status: input.status } : {})
    });

    if (!updated) {
      throw new AppError("Category not found", 404);
    }

    return toSkillCategoryItem(updated);
  }
}
