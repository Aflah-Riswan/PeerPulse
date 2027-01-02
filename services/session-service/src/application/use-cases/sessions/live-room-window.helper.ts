import { SessionEntity } from "../../../domain/entities/session.entity.js";
import { env } from "../../../infrastructure/config/env.js";
import { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import { defaultCreatorInfo, toCreatorInfo } from "../../mappers/skill-listing.mapper.js";
import type { LiveRoomDetails, LiveRoomJoinWindow } from "../../types/session-booking.types.js";
import { AppError } from "../../../errors/app.error.js";
import { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { SessionInitiator } from "../../../domain/types/session-domain.types.js";

export const parseSessionDateTime = (dateStr: string, timeStr: string): Date => {
  return new Date(`${dateStr}T${timeStr}:00${env.SESSION_TIMEZONE_OFFSET}`);
};
export interface SessionCompletionWindow {
  canCompleteNow: boolean;
  endsAt: Date | null;
  secondsUntilEnd: number;
}

export const getSessionCompletionWindow = (
  session: Pick<SessionEntity, "scheduledDate" | "endTime" | "status">,
  now: Date = new Date()
): SessionCompletionWindow => {
  const parsedEnd = parseSessionDateTime(session.scheduledDate, session.endTime);
  if (Number.isNaN(parsedEnd.getTime())) {
    return { canCompleteNow: false, endsAt: null, secondsUntilEnd: 0 };
  }

  const diffMs = parsedEnd.getTime() - now.getTime();
  const isCompletableStatus = session.status === "scheduled" || session.status === "live";

  return {
    canCompleteNow: isCompletableStatus && diffMs <= 0,
    endsAt: parsedEnd,
    secondsUntilEnd: Math.max(0, Math.ceil(diffMs / 1000))
  };
};

export const getLiveRoomJoinWindow = (
  session: Pick<SessionEntity, "scheduledDate" | "startTime" | "endTime" | "status">,
  now: Date = new Date()
): LiveRoomJoinWindow => {
  const startsAt = parseSessionDateTime(session.scheduledDate, session.startTime);
  const endsAt = parseSessionDateTime(session.scheduledDate, session.endTime);
  const completion = getSessionCompletionWindow(session, now);

  const earlyMS = env.LIVE_ROOM_EARLY_JOIN_MINUTES * 60 * 1000;
  const graceMs = env.LIVE_ROOM_GRACE_AFTER_END_MINUTES * 60 * 1000;

  const joinOpensAt = new Date(startsAt.getTime() - earlyMS);
  const joinClosesAt = new Date(endsAt.getTime() + graceMs);

  const nowMs = now.getTime();
  const secondsUntilOpen = Math.max(0, Math.ceil((joinOpensAt.getTime() - nowMs) / 1000));
  const baseWindow = {
    canCompleteNow: completion.canCompleteNow,
    joinOpensAt,
    joinClosesAt,
    startsAt,
    endsAt,
    secondsUntilOpen,
    secondsUntilEnd: completion.secondsUntilEnd
  };

  if (session.status !== "scheduled" && session.status !== "live") {
    return {
      ...baseWindow,
      canJoinNow: false,
      reason: `Cannot join a session with status "${session.status}"`
    };
  }
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return {
      ...baseWindow,
      canJoinNow: false,
      reason: "Session schedule date/time is invalid",
      secondsUntilOpen: 0
    };
  }

  if (nowMs < joinOpensAt.getTime()) {
    return {
      ...baseWindow,
      canJoinNow: false,
      reason: `Live room opens ${env.LIVE_ROOM_EARLY_JOIN_MINUTES} minutes before session start time`
    };
  }
  if (nowMs > joinClosesAt.getTime()) {
    return {
      ...baseWindow,
      canJoinNow: false,
      reason: "This session's live room window has ended",
      secondsUntilOpen: 0
    };
  }
  return {
    ...baseWindow,
    canJoinNow: true,
    reason: null,
    secondsUntilOpen: 0
  };
};

export const findAuthorizedRoomSession = async (
  sessionRepository: ISessionRepository,
  sessionId: string,
  userId: string
): Promise<SessionEntity> => {
  const session = await sessionRepository.findById(sessionId);
  if (!session) {
    throw new AppError("Session not found", 404);
  }
  if (session.studentId !== userId && session.mentorId !== userId) {
    throw new AppError("You do not have access to this live room", 403);
  }
  return session;
};

export const buildLiveRoomDetails = async (
  session: SessionEntity,
  userId: string,
  userDirectoryGateway: IUserDirectoryGateway,
  joinWindow: LiveRoomJoinWindow = getLiveRoomJoinWindow(session),
  reviewRepository?: IReviewRepository
): Promise<LiveRoomDetails> => {
  const viewerRole: SessionInitiator = session.studentId === userId ? "student" : "mentor";
  const peerId = viewerRole === "student" ? session.mentorId : session.studentId;
  const [peerProfile, sessionReviews] = await Promise.all([
    userDirectoryGateway.getUserById(peerId).catch(() => null),
    reviewRepository ? reviewRepository.findBySessionIds([session.id]) : Promise.resolve([])
  ]);

  const hasStudentReviewed =
    session.hasReviewed || sessionReviews.some((review) => review.reviewerRole !== "mentor");
  const hasMentorReviewed = sessionReviews.some((review) => review.reviewerRole === "mentor");

  return {
    session: toSessionProposalDetails(session),
    liveRoomId: session.liveRoomId,
    viewerRole,
    peer: peerProfile ? toCreatorInfo(peerProfile) : defaultCreatorInfo(peerId),
    joinWindow,
    hasStudentReviewed,
    hasMentorReviewed
  };
};
