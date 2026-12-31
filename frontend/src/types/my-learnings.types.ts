import type { PaginationMeta } from "./common.types";
import type {
  PricingType,
  SkillListingCreatorInfo,
  SkillListingStatus,
} from "./skill-listing.types";
import type { ApiResponse } from "./user.types";

export type SessionStatus =
  | "pending"
  | "scheduled"
  | "live"
  | "completed"
  | "cancelled"
  | "rejected"
  | "disputed";

export type EscrowStatus = "none" | "held" | "released" | "refunded" | "disputed";

export interface AssignedAiTopic {
  topic: string;
  assignedAt: string;
}

export interface SessionReviewSummary {
  id: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: string;
}

export interface BaseSessionItem {
  id: string;
  studentId: string;
  mentorId: string;
  listingId: string | null;
  recordingUrl: string | null;
  topic: string;
  category: string;
  studentNote: string;
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pricingType: PricingType;
  feeAmountInr: number;
  escrowStatus: EscrowStatus;
  status: SessionStatus;
  liveRoomId: string;
  actualStartedAt: string | null;
  actualEndedAt: string | null;
  rejectionReason: string | null;
  sessionNotes: string;
  assignedAiTopics: AssignedAiTopic[];
  hasReviewed: boolean;
  createdAt: string;
  updatedAt: string;
  review: SessionReviewSummary | null;
}

export interface LearningSessionItem extends BaseSessionItem {
  mentor: SkillListingCreatorInfo;
}

export interface MyLearningSummary {
  hoursLearned: number;
  completedSessionsCount: number;
  topicsExploredCount: number;
  exploredCategories: string[];
  averageAiScore: number | null;
  upcomingClassesCount: number;
  pastSessionsCount: number;
}

export interface FavoriteMentorItem {
  mentor: SkillListingCreatorInfo;
  givenAverageRating: number;
  completedSessionsWithYou: number;
  lastSessionTopic: string;
}

export interface GetSessionListParams {
  category?: string;
  page?: number;
  limit?: number;
}

export interface GetOwnListingsParams {
  status?: SkillListingStatus | "all";
  page?: number;
  limit?: number;
}

export interface PaginatedLearningSessionsResponse extends ApiResponse<LearningSessionItem[]> {
  pagination: PaginationMeta;
}
