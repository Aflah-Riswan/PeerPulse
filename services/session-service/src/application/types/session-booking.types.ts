import type {
  AiInterviewDifficulty,
  AssignedAiTopic,
  DisputeStatus,
  EscrowStatus,
  PricingType,
  SessionInitiator,
  SessionStatus,
  SkillListingStatus
} from "../../domain/types/session-domain.types.js";
import { SkillListingCreatorInfo } from "./skill-listing.types.js";

export interface BookSessionBody {
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  durationMinutes: number;
  studentNote?: string;
}

export interface BookSessionInput extends BookSessionBody {
  listingId: string;
  studentId: string;
}

export interface OfferTeachBody {
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  durationMinutes: number;
  note?: string;
}

export interface OfferTeachInput extends OfferTeachBody {
  listingId: string;
  mentorId: string;
}

export interface AcceptSessionBody {
  scheduledDate?: string;
  timeSlot?: string;
  startTime?: string;
  durationMinutes?: number;
  note?: string;
}

export interface AcceptSessionInput extends AcceptSessionBody {
  sessionId: string;
  userId: string;
}

export interface RejectSessionInput {
  sessionId: string;
  userId: string;
  reason: string;
}

export interface CancelSessionInput {
  sessionId: string;
  userId: string;
  reason?: string;
}

export type ReactivateSessionMode = "reopen_listing" | "reschedule_session";

export interface ReactivateSessionBody {
  mode: ReactivateSessionMode;
  scheduledDate?: string;
  timeSlot?: string;
  startTime?: string;
  durationMinutes?: number;
  note?: string;
}

export interface ReactivateSessionInput extends ReactivateSessionBody {
  sessionId: string;
  userId: string;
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
  assignedAiTopics: AssignedAiTopic[];
  endsAt: Date | null;
  canCompleteNow: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReactivateSessionResult {
  mode: ReactivateSessionMode;
  session: SessionProposalDetails;
  listingStatus?: SkillListingStatus | null;
}

export interface CompleteSessionBody {
  sessionNotes?: string;
  recordingUrl?: string;
}

export interface CompleteSessionInput extends CompleteSessionBody {
  sessionId: string;
  userId: string;
}

export interface UpdateSessionNotesBody {
  sessionNotes: string;
}

export interface UpdateSessionNotesInput extends UpdateSessionNotesBody {
  sessionId: string;
  userId: string;
}

export interface SubmitSessionReviewBody {
  rating: number;
  compliments?: string[];
  comment?: string;
}

export interface SubmitSessionReviewInput extends SubmitSessionReviewBody {
  sessionId: string;
  userId: string;
}

export interface SessionReviewDetails {
  id: string;
  sessionId: string;
  mentorId: string;
  studentId: string;
  reviewerRole: SessionInitiator;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: Date;
}

export interface ReportSessionAbuseBody {
  reason: string;
  complaintDescription: string;
}

export interface ReportSessionAbuseInput extends ReportSessionAbuseBody {
  sessionId: string;
  userId: string;
}

export interface SessionDisputeDetails {
  id: string;
  sessionId: string;
  complainedBy: string;
  accusedId: string;
  disputedAmountInr: number;
  reason: string;
  complaintDescription: string;
  status: DisputeStatus;
  createdAt: Date;
}

export interface AssignAiInterviewBody {
  topic: string;
  difficulty: AiInterviewDifficulty;
  durationMinutes: number;
  mentorNote?: string;
}

export interface AssignAiInterviewInput extends AssignAiInterviewBody {
  sessionId: string;
  mentorId: string;
}
export interface LiveRoomSessionAccessInput {
  sessionId: string;
  userId: string;
}

export interface LiveRoomJoinWindow {
  canJoinNow: boolean;
  canCompleteNow: boolean;
  reason: string | null;
  joinOpensAt: Date;
  joinClosesAt: Date;
  startsAt: Date;
  endsAt: Date;
  secondsUntilOpen: number;
  secondsUntilEnd: number;
}

export interface LiveRoomDetails {
  session: SessionProposalDetails;
  liveRoomId: string;
  viewerRole: SessionInitiator;
  peer: SkillListingCreatorInfo;
  joinWindow: LiveRoomJoinWindow;
  hasStudentReviewed?: boolean;
  hasMentorReviewed?: boolean;
}
