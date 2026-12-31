import type {
  CreateSkillCategoryInput,
  SkillCategoryItem
} from "../../types/skill-category.types.js";

export interface ICreateSkillCategoryUseCase {
  execute(input: CreateSkillCategoryInput): Promise<SkillCategoryItem>;
}
