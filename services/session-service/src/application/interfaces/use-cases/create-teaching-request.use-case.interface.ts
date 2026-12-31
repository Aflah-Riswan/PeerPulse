import type {
  CreateSkillListingInput,
  SkillListingDetails
} from "../../types/skill-listing.types.js";

export interface ICreateTeachingRequestUseCase {
  execute(input: CreateSkillListingInput): Promise<SkillListingDetails>;
}
