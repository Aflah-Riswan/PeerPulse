import type { BaseSessionItem, LiveRoomDetails } from "../types/my-learnings.types";
import { hasSessionEnded } from "./schedule.utils";

export const formatCallClock = (totalSeconds: number): string => {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (val: number) => String(val).padStart(2, "0");
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
};

export const canCompleteLiveSession = (
  roomDetails: LiveRoomDetails | null,
  nowMs: number,
): boolean => {
  if (!roomDetails) return false;
  const { status, scheduledDate, endTime, endsAt, canCompleteNow } = roomDetails.session;
  if (status !== "scheduled" && status !== "live") return false;
  return hasSessionEnded(
    {
      scheduledDate,
      endTime,
      endsAt: endsAt ?? roomDetails.joinWindow.endsAt,
      canCompleteNow: canCompleteNow ?? roomDetails.joinWindow.canCompleteNow,
    },
    nowMs,
  );
};

export const toLiveModalSession = (
  roomDetails: LiveRoomDetails | null,
  hasSubmittedReview: boolean,
): BaseSessionItem | null => {
  if (!roomDetails) return null;
  return {
    ...roomDetails.session,
    recordingUrl: null,
    actualStartedAt: null,
    actualEndedAt: null,
    assignedAiTopics: roomDetails.session.assignedAiTopics ?? [],
    hasReviewed: hasSubmittedReview,
    review: null,
  };
};
