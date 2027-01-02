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
import type { SessionReviewSummary } from "./my-learnings.types.js";
import type { SkillListingCreatorInfo, SkillListingDetails } from "./skill-listing.types.js";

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

export interface GetTeachingSessionsQuery {
  userId: string;
  category?: string;
  page: number;
  limit: number;
}

export interface TeachingSessionItem {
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
  student: SkillListingCreatorInfo;
  review: SessionReviewSummary | null;
  mentorReview: SessionReviewSummary | null;
  listingStatus?: SkillListingStatus | null;
  listingType?: SkillListingType | null;
}

export interface TeachingSessionsListResult {
  items: TeachingSessionItem[];
  pagination: PaginationMeta;
}

export interface GetMyOffersQuery {
  userId: string;
  status?: SkillListingStatus;
  page: number;
  limit: number;
}

export interface MyOffersListResult {
  items: SkillListingDetails[];
  pagination: PaginationMeta;
}

export interface UpdateMyOfferBody {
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

export interface UpdateMyOfferInput extends UpdateMyOfferBody {
  listingId: string;
  userId: string;
}

export interface DeleteMyOfferInput {
  listingId: string;
  userId: string;
}

export interface DeleteMyOfferResult {
  id: string;
}

export interface GetAppreciationsQuery {
  userId: string;
  page: number;
  limit: number;
}

export interface TeachingAppreciationItem {
  id: string;
  sessionId: string;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: Date;
  student: SkillListingCreatorInfo;
}

export interface TeachingAppreciationsListResult {
  items: TeachingAppreciationItem[];
  pagination: PaginationMeta;
}
