import { SessionEntity } from "../../../domain/entities/session.entity.js";
import { env } from "../../../infrastructure/config/env.js";
import type { LiveRoomJoinWindow } from "../../types/session-booking.types.js";

export const parseSessionDateTime = (dateStr: string, timeStr: string): Date => {
  return new Date(`${dateStr}T${timeStr}:00${env.SESSION_TIMEZONE_OFFSET}`);
};
export const getLiveRoomJoinWindow = (
  session: Pick<SessionEntity, "scheduledDate" | "startTime" | "endTime" | "status">,
  now: Date = new Date()
): LiveRoomJoinWindow => {
  const startsAt = parseSessionDateTime(session.scheduledDate, session.startTime);
  const endsAt = parseSessionDateTime(session.scheduledDate, session.endTime);

  const earlyMS = env.LIVE_ROOM_EARLY_JOIN_MINUTES * 60 * 1000;
  const graceMs = env.LIVE_ROOM_GRACE_AFTER_END_MINUTES * 60 * 1000;

  const joinOpensAt = new Date(startsAt.getTime() - earlyMS);
  const joinClosesAt = new Date(endsAt.getTime() + graceMs);

  const nowMs = now.getTime();
  const secondsUntilOpen = Math.max(0, Math.ceil((joinOpensAt.getTime() - nowMs) / 1000));

  if (session.status !== "scheduled" && session.status !== "live") {
    return {
      canJoinNow: false,
      reason: `Cannot join a session  with status "${session.status}"`,
      joinOpensAt,
      startsAt,
      joinClosesAt,
      secondsUntilOpen,
      endsAt
    };
  }
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return {
      canJoinNow: false,
      reason: "Session schedule date/time is invalid",
      joinOpensAt,
      joinClosesAt,
      startsAt,
      endsAt,
      secondsUntilOpen: 0
    };
  }

  if (nowMs < joinOpensAt.getTime()) {
    return {
      canJoinNow: false,
      reason: `Live room opens ${env.LIVE_ROOM_EARLY_JOIN_MINUTES} minutes before session start time`,
      joinOpensAt,
      startsAt,
      endsAt,
      joinClosesAt,
      secondsUntilOpen
    };
  }
  if (nowMs > joinClosesAt.getTime()) {
    return {
      canJoinNow: false,
      reason: "This session's live room window has ended",
      joinOpensAt,
      joinClosesAt,
      startsAt,
      endsAt,
      secondsUntilOpen: 0
    };
  }
  return {
    canJoinNow: true,
    reason: null,
    joinOpensAt,
    joinClosesAt,
    startsAt,
    endsAt,
    secondsUntilOpen: 0
  };
};
