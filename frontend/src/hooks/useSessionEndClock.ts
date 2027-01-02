import { useEffect, useState } from "react";
import { getSessionEndTimestamp } from "../utils/schedule.utils";

interface ClockSessionLike {
  scheduledDate: string;
  endTime: string;
  endsAt?: string | null;
  status: string;
}

/**
 * Updates the current timestamp once the earliest upcoming/live session passes
 * its scheduled end time so completion buttons unlock automatically.
 */
export const useSessionEndClock = (sessions: ReadonlyArray<ClockSessionLike>): number => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  const futureEndMs = sessions
    .filter((session) => session.status === "scheduled" || session.status === "live")
    .map((session) => getSessionEndTimestamp(session))
    .filter((ms): ms is number => ms !== null && ms > nowMs);

  const nextEndMs = futureEndMs.length > 0 ? Math.min(...futureEndMs) : null;

  useEffect(() => {
    if (nextEndMs === null) return;

    const delayMs = Math.min(Math.max(250, nextEndMs - Date.now() + 250), 60_000);
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [nextEndMs, nowMs]);

  return nowMs;
};
