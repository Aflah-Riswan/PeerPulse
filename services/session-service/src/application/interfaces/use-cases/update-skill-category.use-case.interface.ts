import type {
  SkillCategoryItem,
  UpdateSkillCategoryInput
} from "../../types/skill-category.types.js";

export interface IUpdateSkillCategoryUseCase {
  execute(input: UpdateSkillCategoryInput): Promise<SkillCategoryItem>;
}
