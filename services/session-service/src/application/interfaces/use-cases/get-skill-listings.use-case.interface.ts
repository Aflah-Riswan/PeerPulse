import type {
  GetSkillListingsInput,
  SkillListingListResult
} from "../../types/skill-listing.types.js";

export interface IGetSkillListingsUseCase {
  execute(input: GetSkillListingsInput): Promise<SkillListingListResult>;
}
