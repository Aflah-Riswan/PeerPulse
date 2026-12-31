import {
  CalendarCheck,
  Clock,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  X,
} from "lucide-react";
import { useMemo } from "react";
import {
  computeEndTime24,
  DURATION_PRESETS,
  formatDisplayDate,
  formatTime12h,
  inferSlotFromTime24,
  TIME_SLOTS_META,
  type TimeSlotMeta,
} from "../../utils/schedule.utils";

interface TimeSlotPickerProps {
  timeSlot: string;
  startTime: string;
  durationMinutes?: number;
  scheduledDate?: string;
  allowFlexible?: boolean;
  showDuration?: boolean;
  showPreview?: boolean;
  onTimeSlotChange: (slot: string) => void;
  onStartTimeChange: (time24: string) => void;
  onDurationChange?: (minutes: number) => void;
}

const SLOT_ICONS: Record<TimeSlotMeta["value"], typeof Sun> = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
  Night: Moon,
};

const HOUR_OPTIONS = ["12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"];
const MINUTE_OPTIONS = ["00", "15", "30", "45"] as const;

const parseTime24Parts = (time24: string) => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time24.trim());
  if (!match) {
    return { hour12: "06", minute: "00", period: "PM" as "AM" | "PM" };
  }
  const h24 = Number(match[1]);
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12: String(h12).padStart(2, "0"),
    minute: match[2],
    period,
  };
};

const toTime24 = (hour12: string, minute: string, period: "AM" | "PM"): string => {
  let h = Number(hour12) % 12;
  if (period === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
};

export const TimeSlotPicker = ({
  timeSlot,
  startTime,
  durationMinutes = 60,
  scheduledDate,
  allowFlexible = false,
  showDuration = true,
  showPreview = true,
  onTimeSlotChange,
  onStartTimeChange,
  onDurationChange,
}: TimeSlotPickerProps) => {
  const activeMeta = useMemo(() => {
    return (
      TIME_SLOTS_META.find((item) => item.value.toLowerCase() === timeSlot.toLowerCase()) ??
      TIME_SLOTS_META[2]
    );
  }, [timeSlot]);

  const timeParts = useMemo(() => parseTime24Parts(startTime || activeMeta.defaultTime), [
    startTime,
    activeMeta.defaultTime,
  ]);

  const endTime24 = useMemo(() => {
    if (!startTime) return null;
    return computeEndTime24(startTime, durationMinutes);
  }, [startTime, durationMinutes]);

  const updateCustomClock = (nextHour12: string, nextMinute: string, nextPeriod: "AM" | "PM") => {
    const next24 = toTime24(nextHour12, nextMinute, nextPeriod);
    onStartTimeChange(next24);
    onTimeSlotChange(inferSlotFromTime24(next24));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Time of Day Cards */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">
            Preferred Time Window {allowFlexible ? "" : "*"}
          </span>
          {allowFlexible && (
            <button
              type="button"
              onClick={() => {
                onTimeSlotChange("Flexible");
                onStartTimeChange("");
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                timeSlot === "Flexible"
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Flexible Timing
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TIME_SLOTS_META.map((slot) => {
            const Icon = SLOT_ICONS[slot.value];
            const isSelected = timeSlot.toLowerCase() === slot.value.toLowerCase();

            return (
              <button
                key={slot.value}
                type="button"
                onClick={() => {
                  onTimeSlotChange(slot.value);
                  onStartTimeChange(slot.defaultTime);
                }}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-3 py-2.5 text-center transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/80 text-indigo-700 shadow-xs"
                    : "border-slate-200 bg-slate-50/60 text-slate-600 hover:border-indigo-200 hover:bg-white"
                }`}
              >
                <Icon size={16} className={isSelected ? "text-indigo-600" : "text-slate-400"} />
                <span className="text-xs font-extrabold">{slot.value}</span>
                <span className="text-[10px] font-semibold opacity-75">{slot.rangeLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Exact Time Chips + Custom Clock Pills */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">
            Exact Start Time {allowFlexible ? "(Optional)" : "*"}
          </span>
          {allowFlexible && startTime && (
            <button
              type="button"
              onClick={() => onStartTimeChange("")}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800"
            >
              <X size={12} />
              <span>Clear exact time</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeMeta.quickTimes.map((time24) => {
            const active = startTime === time24;
            return (
              <button
                key={time24}
                type="button"
                onClick={() => {
                  onStartTimeChange(time24);
                  onTimeSlotChange(inferSlotFromTime24(time24));
                }}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                }`}
              >
                {formatTime12h(time24)}
              </button>
            );
          })}
        </div>

        {/* Designed Custom Clock Picker */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <Clock size={14} className="text-indigo-600" />
            <span>Custom Time:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Hour"
              value={timeParts.hour12}
              onChange={(event) =>
                updateCustomClock(event.target.value, timeParts.minute, timeParts.period)
              }
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
            >
              {HOUR_OPTIONS.map((hr) => (
                <option key={hr} value={hr}>
                  {hr}
                </option>
              ))}
            </select>

            <span className="text-xs font-extrabold text-slate-400">:</span>

            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
              {MINUTE_OPTIONS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => updateCustomClock(timeParts.hour12, min, timeParts.period)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-bold transition ${
                    startTime && timeParts.minute === min
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {min}
                </button>
              ))}
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
              {(["AM", "PM"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => updateCustomClock(timeParts.hour12, timeParts.minute, period)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold transition ${
                    startTime && timeParts.period === period
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Duration Presets */}
      {showDuration && onDurationChange && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-slate-700">Session Duration *</span>
          <div className="flex flex-wrap gap-2">
            {DURATION_PRESETS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onDurationChange(option.value)}
                className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                  durationMinutes === option.value
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Preview Summary */}
      {showPreview && startTime && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
            endTime24
              ? "border-emerald-200 bg-emerald-50/70"
              : "border-rose-200 bg-rose-50/80"
          }`}
        >
          <div>
            <span className="block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              Schedule Preview
            </span>
            {endTime24 ? (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                <CalendarCheck size={14} className="text-emerald-600" />
                <span>
                  {scheduledDate ? `${formatDisplayDate(scheduledDate)} · ` : ""}
                  {formatTime12h(startTime)} – {formatTime12h(endTime24)} ({timeSlot} ·{" "}
                  {durationMinutes} mins)
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs font-bold text-rose-700">
                Session end time must finish before midnight on the scheduled day.
              </p>
            )}
          </div>

          {endTime24 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-2xs">
              <ShieldCheck size={13} />
              <span>Ready</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
