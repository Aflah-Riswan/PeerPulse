import type {
  GetSkillCategoriesInput,
  SkillCategoryItem
} from "../../types/skill-category.types.js";

export interface IGetSkillCategoriesUseCase {
  execute(input: GetSkillCategoriesInput): Promise<SkillCategoryItem[]>;
}
