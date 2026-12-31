import type {
  CreateSkillListingInput,
  SkillListingDetails
} from "../../types/skill-listing.types.js";

export interface ICreateLearningRequestUseCase {
  execute(input: CreateSkillListingInput): Promise<SkillListingDetails>;
}
