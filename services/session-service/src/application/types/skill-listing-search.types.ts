import type {
  PricingType,
  SkillLevel,
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { ListingSortOption } from "./skill-listing.types.js";

export interface SkillListingSearchDocument {
  id: string;
  userId: string;
  type: SkillListingType;
  topic: string;
  category: string;
  categoryLower: string;
  skillName: string;
  level: SkillLevel;
  description: string;
  pricingType: PricingType;
  priceInr: number;
  preferredLanguage: string;
  status: SkillListingStatus;
  createdAt: Date | string;
}

export interface SearchSkillListingsParams {
  search: string;
  type?: SkillListingType;
  category?: string;
  level?: SkillLevel;
  pricingType?: PricingType;
  excludeUserId?: string;
  page: number;
  limit: number;
  sortBy: ListingSortOption;
}

export interface SkillListingSearchResult {
  listingIds: string[];
  total: number;
}
