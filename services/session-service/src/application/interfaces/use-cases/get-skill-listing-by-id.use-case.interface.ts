import type { SkillListingDetails } from "../../types/skill-listing.types.js";

export interface IGetSkillListingByIdUseCase {
  execute(listingId: string): Promise<SkillListingDetails>;
}
