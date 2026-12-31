import type {
  AssignedAiTopic,
  EscrowStatus,
  PricingType,
  SessionInitiator,
  SessionStatus
} from "../types/session-domain.types.js";

export interface SessionEntity {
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
  newScheduledDate: string | null;
  newTimeSlot: string | null;
  newStartTime: string | null;
  newEndTime: string | null;
  durationMinutes: number;
  pricingType: PricingType;
  feeAmountInr: number;
  escrowStatus: EscrowStatus;
  status: SessionStatus;
  initiatedBy: SessionInitiator;
  cancelledBy: SessionInitiator | null;
  dismissedByStudent: boolean;
  dismissedByMentor: boolean;
  liveRoomId: string;
  actualStartedAt: Date | null;
  actualEndedAt: Date | null;
  rejectionReason: string | null;
  sessionNotes: string;
  assignedAiTopics: AssignedAiTopic[];
  hasReviewed: boolean;
  createdAt: Date;
  updatedAt: Date;
}
