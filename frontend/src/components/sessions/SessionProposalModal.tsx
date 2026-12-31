import { AlertCircle, CalendarCheck, Handshake, Loader2, X } from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { SessionProposalDetails } from "../../types/my-learnings.types";
import type { SkillListingItem } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import { computeEndTime24, getPresetDates, TIME_SLOTS_META } from "../../utils/schedule.utils";
import { CalendarDatePicker } from "../common/CalendarDatePicker";
import { TimeSlotPicker } from "../common/TimeSlotPicker";

interface SessionProposalModalProps {
  listing: SkillListingItem;
  onClose: () => void;
  onSubmitted: (details: SessionProposalDetails) => void;
}

export const SessionProposalModal = ({
  listing,
  onClose,
  onSubmitted,
}: SessionProposalModalProps) => {
  const isOfferToTeach = listing.type === "learn";
  const { todayIso } = getPresetDates();

  const initialDate =
    listing.preferredDate && listing.preferredDate >= todayIso ? listing.preferredDate : todayIso;
  const matchedSlot = TIME_SLOTS_META.find(
    (s) => s.value.toLowerCase() === (listing.timeOfDay || "").toLowerCase(),
  );
  const initialSlot = matchedSlot?.value ?? "Evening";
  const initialStartTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(listing.targetTime)
    ? listing.targetTime
    : (matchedSlot?.defaultTime ?? "18:00");

  const [scheduledDate, setScheduledDate] = useState(initialDate);
  const [timeSlot, setTimeSlot] = useState<string>(initialSlot);
  const [startTime, setStartTime] = useState(initialStartTime);
  const [durationMinutes, setDurationMinutes] = useState(listing.durationMinutes || 60);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!scheduledDate) {
      setError("Please select a session date.");
      return;
    }
    if (!startTime || !computeEndTime24(startTime, durationMinutes)) {
      setError("Select a valid start time and duration that finishes before midnight.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = isOfferToTeach
        ? await sessionBookingService.offerToTeach(listing.id, {
            scheduledDate,
            timeSlot,
            startTime,
            durationMinutes,
            note: message.trim() || undefined,
          })
        : await sessionBookingService.bookSession(listing.id, {
            scheduledDate,
            timeSlot,
            startTime,
            durationMinutes,
            studentNote: message.trim() || undefined,
          });

      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onSubmitted(result);
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          isOfferToTeach ? "Failed to send teaching offer." : "Failed to submit booking request.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-proposal-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isOfferToTeach
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              {isOfferToTeach ? <Handshake size={19} /> : <CalendarCheck size={19} />}
            </div>
            <div>
              <h2
                id="session-proposal-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                {isOfferToTeach ? "Offer to Teach" : "Book 1-on-1 Session"}
              </h2>
              <p className="text-xs text-slate-500">
                {isOfferToTeach
                  ? "Propose a session schedule for this learning request"
                  : "Choose your preferred slot to request a 1-on-1 session"}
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

            {/* Peer & Topic Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                  {isOfferToTeach ? "Student Requester" : "Mentor"}
                </span>
                <p className="text-sm font-bold text-slate-900">{listing.creator.fullName}</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-indigo-600">
                  {listing.topic}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  listing.pricingType === "free"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {listing.pricingType === "free" ? "Free Session" : `₹${listing.priceInr}`}
              </span>
            </div>

            <CalendarDatePicker
              label="1. Select Session Date *"
              value={scheduledDate}
              onChange={setScheduledDate}
              requestedDate={listing.preferredDate || undefined}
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
              <label htmlFor="proposal-note" className="mb-1.5 block text-xs font-bold text-slate-700">
                {isOfferToTeach
                  ? "Quick Message to Student (Optional)"
                  : "What do you want to cover? (Optional)"}
              </label>
              <textarea
                id="proposal-note"
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={
                  isOfferToTeach
                    ? "Share how you plan to walk them through this topic..."
                    : "Share your questions, current level, or goals for this session..."
                }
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
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CalendarCheck size={16} />
              )}
              <span>{isOfferToTeach ? "Send Teaching Offer" : "Send Booking Request"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
