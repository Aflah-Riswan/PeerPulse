import type { UpdateMyOfferInput } from "../../types/my-teachings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";

export interface IUpdateMyTeachingOfferUseCase {
  execute(input: UpdateMyOfferInput): Promise<SkillListingDetails>;
}
