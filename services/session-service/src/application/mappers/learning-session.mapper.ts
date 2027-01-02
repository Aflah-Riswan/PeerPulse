import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type {
  SkillListingStatus,
  SkillListingType
} from "../../domain/types/session-domain.types.js";
import type { LearningSessionItem } from "../types/my-learnings.types.js";
import type { UserProfileSummary } from "../types/user-directory.types.js";
import { getSessionCompletionWindow } from "../use-cases/sessions/live-room-window.helper.js";
import { toReviewSummary, type SessionReviewPair } from "./session-booking.mapper.js";
import { defaultCreatorInfo, toCreatorInfo } from "./skill-listing.mapper.js";

export const toSessionWithMentor = (
  session: SessionEntity,
  mentorById: Map<string, UserProfileSummary>,
  reviewPairBySessionId: Map<string, SessionReviewPair>,
  listingStatusById?: Map<string, SkillListingStatus>,
  listingTypeById?: Map<string, SkillListingType>
): LearningSessionItem => {
  const mentor = mentorById.get(session.mentorId);
  const reviewPair = reviewPairBySessionId.get(session.id);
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
    hasReviewed: Boolean(reviewPair?.studentReview) || session.hasReviewed,
    hasMentorReviewed: Boolean(reviewPair?.mentorReview),
    endsAt: completionWindow.endsAt,
    canCompleteNow: completionWindow.canCompleteNow,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    mentor: mentor ? toCreatorInfo(mentor) : defaultCreatorInfo(session.mentorId),
    review: toReviewSummary(reviewPair?.studentReview),
    mentorReview: toReviewSummary(reviewPair?.mentorReview),
    listingStatus: session.listingId ? (listingStatusById?.get(session.listingId) ?? null) : null,
    listingType: session.listingId ? (listingTypeById?.get(session.listingId) ?? null) : null
  };
};
