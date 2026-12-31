import type { PaginationMeta } from "./common.types";
import type { ApiResponse } from "./user.types";

export type SkillListingType = "learn" | "teach";
export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type PricingType = "free" | "paid";
export type SkillListingStatus = "open" | "matched" | "completed" | "closed" | "taken_down";
export type ListingSortOption = "recent" | "oldest" | "highest_price" | "lowest_price";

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

export interface SkillListingItem {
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
  createdAt: string;
  updatedAt: string;
  creator: SkillListingCreatorInfo;
}

export interface SkillListingTabCounts {
  learnCount: number;
  teachCount: number;
}

export interface GetSkillListingsParams {
  type?: SkillListingType;
  category?: string;
  level?: SkillLevel | "all";
  pricingType?: PricingType | "all";
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: ListingSortOption;
}

export interface SkillListingsApiResponse extends ApiResponse<SkillListingItem[]> {
  pagination: PaginationMeta;
  counts: SkillListingTabCounts;
}

export interface CreateSkillListingPayload {
  topic: string;
  category: string;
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

export interface UpdateSkillListingPayload extends Partial<CreateSkillListingPayload> {
  status?: "open" | "closed";
}

export interface PaginatedListingsApiResponse extends ApiResponse<SkillListingItem[]> {
  pagination: PaginationMeta;
}

export interface DeleteListingResult {
  id: string;
}
