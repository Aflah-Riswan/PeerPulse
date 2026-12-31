import type {
  EscrowStatus,
  PricingType,
  SessionInitiator,
  SessionStatus
} from "../../domain/types/session-domain.types.js";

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
  liveRoomId: string;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}
