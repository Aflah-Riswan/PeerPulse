import { SessionEntity } from "../../../domain/entities/session.entity.js";
import { env } from "../../../infrastructure/config/env.js";
import type { LiveRoomJoinWindow } from "../../types/session-booking.types.js";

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
