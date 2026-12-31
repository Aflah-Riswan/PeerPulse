import type { PaginationMeta } from "./common.types";
import type { BaseSessionItem } from "./my-learnings.types";
import type {
  SkillListingCreatorInfo,
  SkillListingStatus,
  SkillListingType,
} from "./skill-listing.types";
import type { ApiResponse } from "./user.types";

export interface MyTeachingSummary {
  freeSessionsTaughtCount: number;
  freeSessionTarget: number;
  isProUnlocked: boolean;
  averageRating: number;
  totalReviewsCount: number;
  walletEarningsInr: number;
  pendingRequestsCount: number;
  sentOffersCount: number;
  upcomingClassesCount: number;
  pastSessionsCount: number;
}

export interface TeachingSessionItem extends BaseSessionItem {
  student: SkillListingCreatorInfo;
  listingStatus?: SkillListingStatus | null;
  listingType?: SkillListingType | null;
}

export interface TeachingAppreciationItem {
  id: string;
  sessionId: string;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: string;
  student: SkillListingCreatorInfo;
}

export interface GetAppreciationsParams {
  page?: number;
  limit?: number;
}

export interface PaginatedTeachingSessionsResponse extends ApiResponse<TeachingSessionItem[]> {
  pagination: PaginationMeta;
}

export interface PaginatedAppreciationsResponse extends ApiResponse<TeachingAppreciationItem[]> {
  pagination: PaginationMeta;
}
