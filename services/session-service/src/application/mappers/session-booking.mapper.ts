import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type { SessionProposalDetails } from "../types/session-booking.types.js";

export const toSessionProposalDetails = (session: SessionEntity): SessionProposalDetails => ({
  id: session.id,
  studentId: session.studentId,
  mentorId: session.mentorId,
  listingId: session.listingId,
  topic: session.topic,
  category: session.category,
  studentNote: session.studentNote,
  sessionNotes: session.sessionNotes,
  scheduledDate: session.scheduledDate,
  timeSlot: session.timeSlot,
  startTime: session.startTime,
  endTime: session.endTime,
  durationMinutes: session.durationMinutes,
  pricingType: session.pricingType,
  feeAmountInr: session.feeAmountInr,
  escrowStatus: session.escrowStatus,
  status: session.status,
  initiatedBy: session.initiatedBy,
  cancelledBy: session.cancelledBy,
  liveRoomId: session.liveRoomId,
  rejectionReason: session.rejectionReason,
  createdAt: session.createdAt,
  updatedAt: session.updatedAt
});
