import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  formatDisplayDate,
  getPresetDates,
  parseIsoDate,
  toIsoDateString,
} from "../../utils/schedule.utils";

interface CalendarDatePickerProps {
  value: string;
  onChange: (isoDate: string) => void;
  label?: string;
  placeholder?: string;
  minDate?: string;
  requestedDate?: string;
  variant?: "inline" | "popover";
  allowClear?: boolean;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export const CalendarDatePicker = ({
  value,
  onChange,
  label,
  placeholder = "Choose date",
  minDate,
  requestedDate,
  variant = "inline",
  allowClear = false,
}: CalendarDatePickerProps) => {
  const { todayIso, tomorrowIso, weekendIso } = useMemo(() => getPresetDates(), []);
  const effectiveMinDate = minDate ?? todayIso;

  const initialAnchor = useMemo(() => {
    return parseIsoDate(value) ?? parseIsoDate(effectiveMinDate) ?? new Date();
  }, [value, effectiveMinDate]);

  const [viewYear, setViewYear] = useState(initialAnchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialAnchor.getMonth());
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen || variant !== "popover") return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, variant]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay() (0=Sun..6=Sat) to Monday-first offset (0=Mon..6=Sun)
    const mondayOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; disabled: boolean } | null> = [];
    for (let i = 0; i < mondayOffset; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const iso = toIsoDateString(dateObj);
      const disabled = Boolean(effectiveMinDate && iso < effectiveMinDate);
      cells.push({ iso, day, disabled });
    }
    return cells;
  }, [viewYear, viewMonth, effectiveMinDate]);

  const monthTitle = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [viewYear, viewMonth]);

  const selectDate = (iso: string) => {
    onChange(iso);
    const parsed = parseIsoDate(iso);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
    if (variant === "popover") {
      setIsOpen(false);
    }
  };

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const renderCalendarSurface = () => (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Quick Preset Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {requestedDate && (!effectiveMinDate || requestedDate >= effectiveMinDate) && (
          <button
            type="button"
            onClick={() => selectDate(requestedDate)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition ${
              value === requestedDate
                ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            Requested ({formatDisplayDate(requestedDate).split(",")[1]?.trim() || requestedDate})
          </button>
        )}

        {[
          { key: "Today", iso: todayIso },
          { key: "Tomorrow", iso: tomorrowIso },
          { key: "This Weekend", iso: weekendIso },
        ]
          .filter((preset) => !effectiveMinDate || preset.iso >= effectiveMinDate)
          .map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => selectDate(preset.iso)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                value === preset.iso
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60"
              }`}
            >
              {preset.key}
            </button>
          ))}

        {allowClear && value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              if (variant === "popover") setIsOpen(false);
            }}
            className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            Clear
          </button>
        )}
      </div>

      {/* Month Header */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
        <button
          type="button"
          onClick={() => stepMonth(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
        >
          <ChevronLeft size={15} />
        </button>

        <div className="flex items-center gap-2">
          <CalendarIcon size={14} className="text-indigo-600" />
          <span className="text-sm font-extrabold text-slate-900">{monthTitle}</span>
        </div>

        <button
          type="button"
          onClick={() => stepMonth(1)}
          aria-label="Next month"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Calendar Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="py-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase"
          >
            {day}
          </span>
        ))}

        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <span key={`empty-${idx}`} className="h-9" />;
          }

          const isSelected = value === cell.iso;
          const isToday = cell.iso === todayIso;
          const isRequested = requestedDate === cell.iso;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={cell.disabled}
              onClick={() => selectDate(cell.iso)}
              title={cell.iso}
              className={`relative flex h-9 cursor-pointer items-center justify-center rounded-xl text-xs font-bold transition ${
                cell.disabled
                  ? "cursor-not-allowed text-slate-300"
                  : isSelected
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/35"
                    : isRequested
                      ? "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : isToday
                        ? "border border-indigo-300 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100"
                        : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{cell.day}</span>
              {isToday && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-indigo-600" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  if (variant === "inline") {
    return (
      <div className="flex flex-col gap-2">
        {label && <span className="text-xs font-bold text-slate-700">{label}</span>}
        {renderCalendarSurface()}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      {label && <span className="text-xs font-bold text-slate-700">{label}</span>}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
            isOpen
              ? "border-indigo-500 bg-white ring-3 ring-indigo-500/15"
              : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white"
          }`}
        >
          <span className={value ? "font-semibold text-slate-900" : "text-slate-400"}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <CalendarIcon size={16} className="shrink-0 text-indigo-600" />
        </button>

        {allowClear && value && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => onChange("")}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 z-30 mt-2 w-full min-w-[300px] sm:w-[330px]">
          {renderCalendarSurface()}
        </div>
      )}
    </div>
  );
};
