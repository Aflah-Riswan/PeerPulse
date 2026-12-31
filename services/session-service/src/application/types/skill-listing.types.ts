import type {
  PricingType,
  SkillLevel,
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { PaginationMeta } from "./base-repository.types.js";

export interface CreateSkillListingBody {
  topic: string;
  category: string;
  skillName: string;
  level: SkillLevel;
  description: string;
  pricingType: PricingType;
  priceInr: number;
  urgency: string;
  preferredDate: string;
  deadlineDate: string;
  timeOfDay: string;
  targetTime: string;
  durationMinutes: number;
  preferredLanguage: string;
  secondaryLanguage: string;
}

export interface CreateSkillListingInput extends CreateSkillListingBody {
  userId: string;
}

export interface SkillListingCreatorInfo {
  id: string;
  fullName: string;
  avatarUrl: string;
  tagline: string;
  isVerifiedMentor: boolean;
  reputationScore: number;
  averageRating: number;
  totalReviewsCount: number;
}

export interface SkillListingDetails {
  id: string;
  userId: string;
  type: SkillListingType;
  topic: string;
  category: string;
  skillName: string;
  level: SkillLevel;
  description: string;
  pricingType: PricingType;
  priceInr: number;
  urgency: string;
  preferredDate: string;
  deadlineDate: string;
  timeOfDay: string;
  targetTime: string;
  durationMinutes: number;
  preferredLanguage: string;
  secondaryLanguage: string;
  status: SkillListingStatus;
  takenDownReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  creator: SkillListingCreatorInfo;
}

export type ListingSortOption = "recent" | "oldest" | "highest_price" | "lowest_price";

export interface GetSkillListingsInput {
  type?: SkillListingType;
  category?: string;
  level?: SkillLevel;
  pricingType?: PricingType;
  search?: string;
  excludeUserId?: string;
  page: number;
  limit: number;
  sortBy: ListingSortOption;
}

export interface SkillListingTabCounts {
  learnCount: number;
  teachCount: number;
}

export interface SkillListingListResult {
  items: SkillListingDetails[];
  pagination: PaginationMeta;
  counts: SkillListingTabCounts;
}
