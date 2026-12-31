import type { UpdateMyRequestInput } from "../../types/my-learnings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";

export interface IUpdateMyRequestUseCase {
  execute(input: UpdateMyRequestInput): Promise<SkillListingDetails>;
}
