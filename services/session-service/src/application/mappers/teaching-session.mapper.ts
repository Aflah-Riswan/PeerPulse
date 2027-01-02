import type { ReviewEntity } from "../../domain/entities/review.entity.js";
import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type {
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { TeachingAppreciationItem, TeachingSessionItem } from "../types/my-teachings.types.js";
import type { UserProfileSummary } from "../types/user-directory.types.js";
import { getSessionCompletionWindow } from "../use-cases/sessions/live-room-window.helper.js";
import { defaultCreatorInfo, toCreatorInfo } from "./skill-listing.mapper.js";

export const toSessionWithStudent = (
  session: SessionEntity,
  studentById: Map<string, UserProfileSummary>,
  reviewBySessionId: Map<string, ReviewEntity>,
  listingStatusById?: Map<string, SkillListingStatus>,
  listingTypeById?: Map<string, SkillListingType>
): TeachingSessionItem => {
  const student = studentById.get(session.studentId);
  const review = reviewBySessionId.get(session.id);
  const completionWindow = getSessionCompletionWindow(session);

  return {
    id: session.id,
    studentId: session.studentId,
    mentorId: session.mentorId,
    listingId: session.listingId,
    recordingUrl: session.recordingUrl,
    topic: session.topic,
    category: session.category,
    studentNote: session.studentNote,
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
    actualStartedAt: session.actualStartedAt,
    actualEndedAt: session.actualEndedAt,
    rejectionReason: session.rejectionReason,
    sessionNotes: session.sessionNotes,
    assignedAiTopics: session.assignedAiTopics,
    hasReviewed: session.hasReviewed,
    endsAt: completionWindow.endsAt,
    canCompleteNow: completionWindow.canCompleteNow,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    student: student ? toCreatorInfo(student) : defaultCreatorInfo(session.studentId),
    review: review
      ? {
          id: review.id,
          rating: review.rating,
          compliments: review.compliments,
          comment: review.comment,
          createdAt: review.createdAt
        }
      : null,
    listingStatus: session.listingId ? (listingStatusById?.get(session.listingId) ?? null) : null,
    listingType: session.listingId ? (listingTypeById?.get(session.listingId) ?? null) : null
  };
};

export const toAppreciationWithStudent = (
  review: ReviewEntity,
  studentById: Map<string, UserProfileSummary>
): TeachingAppreciationItem => {
  const student = studentById.get(review.studentId);
  return {
    id: review.id,
    sessionId: review.sessionId,
    topic: review.topic,
    rating: review.rating,
    compliments: review.compliments,
    comment: review.comment,
    createdAt: review.createdAt,
    student: student ? toCreatorInfo(student) : defaultCreatorInfo(review.studentId)
  };
};
