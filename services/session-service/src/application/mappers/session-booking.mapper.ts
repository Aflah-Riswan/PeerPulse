import type { ReviewEntity } from "../../domain/entities/review.entity.js";
import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type { SessionReviewSummary } from "../types/my-learnings.types.js";
import type { SessionProposalDetails } from "../types/session-booking.types.js";
import { getSessionCompletionWindow } from "../use-cases/sessions/live-room-window.helper.js";

export interface SessionReviewPair {
  studentReview?: ReviewEntity;
  mentorReview?: ReviewEntity;
}

export const toReviewSummary = (review?: ReviewEntity): SessionReviewSummary | null => {
  if (!review) return null;
  return {
    id: review.id,
    reviewerRole: review.reviewerRole,
    rating: review.rating,
    compliments: review.compliments,
    comment: review.comment,
    createdAt: review.createdAt
  };
};

export const groupReviewsBySessionId = (
  reviews: ReviewEntity[]
): Map<string, SessionReviewPair> => {
  const map = new Map<string, SessionReviewPair>();
  for (const review of reviews) {
    const pair = map.get(review.sessionId) ?? {};
    if (review.reviewerRole === "mentor") {
      pair.mentorReview = review;
    } else {
      pair.studentReview = review;
    }
    map.set(review.sessionId, pair);
  }
  return map;
};

export const toSessionProposalDetails = (session: SessionEntity): SessionProposalDetails => {
  const completionWindow = getSessionCompletionWindow(session);

  return {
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
    assignedAiTopics: session.assignedAiTopics,
    endsAt: completionWindow.endsAt,
    canCompleteNow: completionWindow.canCompleteNow,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt
  };
};
