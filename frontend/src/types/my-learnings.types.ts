import type { PaginationMeta } from "./common.types";
import type {
  PricingType,
  SkillListingCreatorInfo,
  SkillListingStatus,
  SkillListingType,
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
export type SessionInitiator = "student" | "mentor";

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
  initiatedBy: SessionInitiator;
  cancelledBy: SessionInitiator | null;
  liveRoomId: string;
  actualStartedAt: string | null;
  actualEndedAt: string | null;
  rejectionReason: string | null;
  sessionNotes: string;
  assignedAiTopics: AssignedAiTopic[];
  hasReviewed: boolean;
  endsAt?: string | null;
  canCompleteNow?: boolean;
  createdAt: string;
  updatedAt: string;
  review: SessionReviewSummary | null;
}

export interface LearningSessionItem extends BaseSessionItem {
  mentor: SkillListingCreatorInfo;
  listingStatus?: SkillListingStatus | null;
  listingType?: SkillListingType | null;
}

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

export interface BookSessionPayload {
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  durationMinutes: number;
  studentNote?: string;
}

export interface OfferTeachPayload {
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  durationMinutes: number;
  note?: string;
}

export interface AcceptSessionPayload {
  scheduledDate?: string;
  timeSlot?: string;
  startTime?: string;
  durationMinutes?: number;
  note?: string;
}

export interface SessionProposalDetails {
  id: string;
  studentId: string;
  mentorId: string;
  listingId: string | null;
  topic: string;
  category: string;
  studentNote: string;
  sessionNotes: string;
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
  rejectionReason: string | null;
  endsAt?: string | null;
  canCompleteNow?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReactivateSessionMode = "reopen_listing" | "reschedule_session";

export interface ReactivateSessionPayload {
  mode: ReactivateSessionMode;
  scheduledDate?: string;
  timeSlot?: string;
  startTime?: string;
  durationMinutes?: number;
  note?: string;
}

export interface ReactivateSessionResult {
  mode: ReactivateSessionMode;
  session: SessionProposalDetails;
  listingStatus?: SkillListingStatus | null;
}

export interface CompleteSessionPayload {
  sessionNotes?: string;
  recordingUrl?: string;
}

export interface UpdateSessionNotesPayload {
  sessionNotes: string;
}

export interface SubmitSessionReviewPayload {
  rating: number;
  compliments?: string[];
  comment?: string;
}

export interface SubmittedReviewDetails {
  id: string;
  sessionId: string;
  mentorId: string;
  studentId: string;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: string;
}

export interface LiveRoomJoinWindow {
  canJoinNow: boolean;
  canCompleteNow: boolean;
  reason: string | null;
  joinOpensAt: string;
  joinClosesAt: string;
  startsAt: string;
  endsAt: string;
  secondsUntilOpen: number;
  secondsUntilEnd: number;
}

export interface LiveRoomDetails {
  session: SessionProposalDetails;
  liveRoomId: string;
  viewerRole: SessionInitiator;
  peer: SkillListingCreatorInfo;
  joinWindow: LiveRoomJoinWindow;
}
