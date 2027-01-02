export interface TimeSlotMeta {
  value: "Morning" | "Afternoon" | "Evening" | "Night";
  rangeLabel: string;
  quickTimes: string[];
  defaultTime: string;
}

export const TIME_SLOTS_META: readonly TimeSlotMeta[] = [
  {
    value: "Morning",
    rangeLabel: "8 AM - 12 PM",
    quickTimes: ["08:30", "09:00", "10:00", "11:00", "11:30"],
    defaultTime: "10:00",
  },
  {
    value: "Afternoon",
    rangeLabel: "12 PM - 5 PM",
    quickTimes: ["12:30", "14:00", "15:00", "16:00", "16:30"],
    defaultTime: "14:00",
  },
  {
    value: "Evening",
    rangeLabel: "5 PM - 8 PM",
    quickTimes: ["17:00", "18:00", "18:30", "19:00", "19:30"],
    defaultTime: "18:00",
  },
  {
    value: "Night",
    rangeLabel: "8 PM - 11 PM",
    quickTimes: ["20:00", "20:30", "21:00", "21:30", "22:00"],
    defaultTime: "20:30",
  },
];

export const DURATION_PRESETS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 30, label: "30 mins" },
  { value: 45, label: "45 mins" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hrs" },
  { value: 120, label: "2 hours" },
];

export const toIsoDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const parseIsoDate = (iso: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
};

export const getPresetDates = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const weekend = new Date(today);
  const dayOfWeek = today.getDay(); // 0=Sun..6=Sat
  const daysUntilSaturday = dayOfWeek === 6 ? 7 : (6 - dayOfWeek + 7) % 7 || 6;
  weekend.setDate(today.getDate() + daysUntilSaturday);

  return {
    todayIso: toIsoDateString(today),
    tomorrowIso: toIsoDateString(tomorrow),
    weekendIso: toIsoDateString(weekend),
  };
};

export const formatDisplayDate = (isoDate: string): string => {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate || "Select a date";
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatTime12h = (time24: string): string => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time24.trim());
  if (!match) return time24;
  const hours24 = Number(match[1]);
  const mins = match[2];
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, "0")}:${mins} ${period}`;
};

export const computeEndTime24 = (startTime24: string, durationMinutes: number): string | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(startTime24.trim());
  if (!match) return null;
  const total = Number(match[1]) * 60 + Number(match[2]) + durationMinutes;
  if (total >= 24 * 60) return null;
  const endH = String(Math.floor(total / 60)).padStart(2, "0");
  const endM = String(total % 60).padStart(2, "0");
  return `${endH}:${endM}`;
};

export const inferSlotFromTime24 = (
  time24: string,
): "Morning" | "Afternoon" | "Evening" | "Night" => {
  const hour = Number(time24.split(":")[0]);
  if (Number.isNaN(hour)) return "Evening";
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 20) return "Evening";
  return "Night";
};

export interface SessionTimingLike {
  scheduledDate: string;
  endTime: string;
  endsAt?: string | null;
  canCompleteNow?: boolean;
}

export const getSessionEndTimestamp = (session: SessionTimingLike): number | null => {
  if (session.endsAt) {
    const serverMs = Date.parse(session.endsAt);
    if (!Number.isNaN(serverMs)) return serverMs;
  }

  const parsedDate = parseIsoDate(session.scheduledDate);
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(session.endTime.trim());
  if (!parsedDate || !timeMatch) return null;

  parsedDate.setHours(Number(timeMatch[1]), Number(timeMatch[2]), 0, 0);
  return parsedDate.getTime();
};

export const hasSessionEnded = (
  session: SessionTimingLike,
  nowMs: number = Date.now(),
): boolean => {
  const endMs = getSessionEndTimestamp(session);
  if (endMs !== null) {
    return nowMs >= endMs;
  }
  return Boolean(session.canCompleteNow);
};
