import type {
  AssignedAiTopic,
  EscrowStatus,
  PricingType,
  SessionInitiator,
  SessionStatus,
  SkillLevel,
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { PaginationMeta } from "./base-repository.types.js";
import type { SkillListingCreatorInfo, SkillListingDetails } from "./skill-listing.types.js";

export interface MyLearningSummary {
  hoursLearned: number;
  completedSessionsCount: number;
  topicsExploredCount: number;
  exploredCategories: string[];
  averageAiScore: number | null;
  upcomingClassesCount: number;
  pendingMentorOffersCount: number;
  pastSessionsCount: number;
}

export interface GetMySessionsQuery {
  userId: string;
  category?: string;
  page: number;
  limit: number;
}

export interface SessionReviewSummary {
  id: string;
  reviewerRole?: SessionInitiator;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: Date;
}

export interface LearningSessionItem {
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
  initiatedBy: SessionInitiator;
  cancelledBy: SessionInitiator | null;
  liveRoomId: string;
  actualStartedAt: Date | null;
  actualEndedAt: Date | null;
  rejectionReason: string | null;
  sessionNotes: string;
  assignedAiTopics: AssignedAiTopic[];
  hasReviewed: boolean;
  hasMentorReviewed: boolean;
  endsAt: Date | null;
  canCompleteNow: boolean;
  createdAt: Date;
  updatedAt: Date;
  mentor: SkillListingCreatorInfo;
  review: SessionReviewSummary | null;
  mentorReview: SessionReviewSummary | null;
  listingStatus?: SkillListingStatus | null;
  listingType?: SkillListingType | null;
}

export interface MySessionsListResult {
  items: LearningSessionItem[];
  pagination: PaginationMeta;
}

export interface GetMyRequestsQuery {
  userId: string;
  status?: SkillListingStatus;
  page: number;
  limit: number;
}

export interface MyRequestsListResult {
  items: SkillListingDetails[];
  pagination: PaginationMeta;
}

export interface UpdateMyRequestBody {
  topic?: string;
  category?: string;
  level?: SkillLevel;
  description?: string;
  pricingType?: PricingType;
  priceInr?: number;
  urgency?: string;
  preferredDate?: string;
  deadlineDate?: string;
  timeOfDay?: string;
  targetTime?: string;
  durationMinutes?: number;
  preferredLanguage?: string;
  secondaryLanguage?: string;
  status?: "open" | "closed";
}

export interface UpdateMyRequestInput extends UpdateMyRequestBody {
  listingId: string;
  userId: string;
}

export interface DeleteMyRequestInput {
  listingId: string;
  userId: string;
}

export interface DeleteMyRequestResult {
  id: string;
}

export interface FavoriteMentorItem {
  mentor: SkillListingCreatorInfo;
  givenAverageRating: number;
  completedSessionsWithYou: number;
  lastSessionTopic: string;
}
