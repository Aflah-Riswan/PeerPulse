import type { ReviewEntity } from "../../domain/entities/review.entity.js";
import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type {
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { LearningSessionItem, SessionReviewSummary } from "../types/my-learnings.types.js";
import type { UserProfileSummary } from "../types/user-directory.types.js";
import { getSessionCompletionWindow } from "../use-cases/sessions/live-room-window.helper.js";
import { defaultCreatorInfo, toCreatorInfo } from "./skill-listing.mapper.js";

const toReviewSummary = (review?: ReviewEntity): SessionReviewSummary | null => {
  if (!review) return null;
  return {
    id: review.id,
    rating: review.rating,
    compliments: review.compliments,
    comment: review.comment,
    createdAt: review.createdAt
  };
};

export const toSessionWithMentor = (
  session: SessionEntity,
  mentorById: Map<string, UserProfileSummary>,
  reviewBySessionId: Map<string, ReviewEntity>,
  listingStatusById?: Map<string, SkillListingStatus>,
  listingTypeById?: Map<string, SkillListingType>
): LearningSessionItem => {
  const mentor = mentorById.get(session.mentorId);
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
    mentor: mentor ? toCreatorInfo(mentor) : defaultCreatorInfo(session.mentorId),
    review: toReviewSummary(review),
    listingStatus: session.listingId ? (listingStatusById?.get(session.listingId) ?? null) : null,
    listingType: session.listingId ? (listingTypeById?.get(session.listingId) ?? null) : null
  };
};
