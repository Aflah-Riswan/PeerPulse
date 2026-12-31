import { AlertCircle, CalendarCheck, CheckCircle2, Loader2, X } from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SessionProposalDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import {
  computeEndTime24,
  formatDisplayDate,
  formatTime12h,
  getPresetDates,
  TIME_SLOTS_META,
} from "../../utils/schedule.utils";
import { CalendarDatePicker } from "../common/CalendarDatePicker";
import { TimeSlotPicker } from "../common/TimeSlotPicker";

interface AcceptScheduleModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  peerRoleLabel: string;
  onClose: () => void;
  onAccepted: (details: SessionProposalDetails) => void;
}

export const AcceptScheduleModal = ({
  session,
  peer,
  peerRoleLabel,
  onClose,
  onAccepted,
}: AcceptScheduleModalProps) => {
  const { todayIso } = getPresetDates();
  const initialDate =
    session.scheduledDate && session.scheduledDate >= todayIso ? session.scheduledDate : todayIso;
  const matchedSlot = TIME_SLOTS_META.find(
    (s) => s.value.toLowerCase() === (session.timeSlot || "").toLowerCase(),
  );

  const [scheduledDate, setScheduledDate] = useState(initialDate);
  const [timeSlot, setTimeSlot] = useState<string>(matchedSlot?.value ?? "Evening");
  const [startTime, setStartTime] = useState(session.startTime || "18:00");
  const [durationMinutes, setDurationMinutes] = useState(session.durationMinutes || 60);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!scheduledDate) {
      setError("Please choose a date to schedule the session.");
      return;
    }
    if (!startTime || !computeEndTime24(startTime, durationMinutes)) {
      setError("Select a valid start time and duration finishing before midnight.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await sessionBookingService.acceptSession(session.id, {
        scheduledDate,
        timeSlot,
        startTime,
        durationMinutes,
        note: note.trim() || undefined,
      });
      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onAccepted(updated);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to confirm and schedule session."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accept-schedule-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CalendarCheck size={19} />
            </div>
            <div>
              <h2
                id="accept-schedule-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                Accept &amp; Schedule Session
              </h2>
              <p className="text-xs text-slate-500">
                Confirm or adjust the date and time to lock in this 1-on-1 session
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                  {peerRoleLabel}
                </span>
                <p className="text-sm font-bold text-slate-900">{peer.fullName}</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-indigo-600">
                  {session.topic}
                </p>
              </div>

              <div className="text-right">
                <span className="block text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                  Proposed Slot
                </span>
                <span className="mt-0.5 inline-block rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                  {formatDisplayDate(session.scheduledDate)} · {formatTime12h(session.startTime)}
                </span>
              </div>
            </div>

            <CalendarDatePicker
              label="1. Confirmed Date *"
              value={scheduledDate}
              onChange={setScheduledDate}
              requestedDate={session.scheduledDate}
              variant="inline"
            />

            <TimeSlotPicker
              timeSlot={timeSlot}
              startTime={startTime}
              durationMinutes={durationMinutes}
              scheduledDate={scheduledDate}
              onTimeSlotChange={setTimeSlot}
              onStartTimeChange={setStartTime}
              onDurationChange={setDurationMinutes}
            />

            <div>
              <label htmlFor="accept-note" className="mb-1.5 block text-xs font-bold text-slate-700">
                Confirmation Note (Optional)
              </label>
              <textarea
                id="accept-note"
                rows={2}
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Share preparation notes, agenda items, or a welcome message..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              <span>Confirm Schedule &amp; Accept</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
