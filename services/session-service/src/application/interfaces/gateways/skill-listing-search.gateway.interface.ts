import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type {
  SearchSkillListingsParams,
  SkillListingSearchResult
} from "../../types/skill-listing-search.types.js";

export interface ISkillListingSearchGateway {
  indexListing(listing: SkillListingEntity): Promise<void>;
  deleteListing(listingId: string): Promise<void>;
  searchListingIds(params: SearchSkillListingsParams): Promise<SkillListingSearchResult>;
}
