import {
  AlertCircle,
  CalendarCheck,
  Globe,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type {
  BaseSessionItem,
  ReactivateSessionMode,
  ReactivateSessionResult,
} from "../../types/my-learnings.types";
import type {
  SkillListingCreatorInfo,
  SkillListingStatus,
  SkillListingType,
} from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import {
  computeEndTime24,
  getPresetDates,
  TIME_SLOTS_META,
} from "../../utils/schedule.utils";
import { getCancelledByLabel } from "../../utils/session.utils";
import { CalendarDatePicker } from "../common/CalendarDatePicker";
import { TimeSlotPicker } from "../common/TimeSlotPicker";

interface ReactivateCancelledSessionModalProps {
  session: BaseSessionItem & {
    listingStatus?: SkillListingStatus | null;
    listingType?: SkillListingType | null;
  };
  peer: SkillListingCreatorInfo;
  peerRoleLabel: string;
  viewerRole: "student" | "mentor";
  onClose: () => void;
  onReactivated: (result: ReactivateSessionResult) => void;
}

export const ReactivateCancelledSessionModal = ({
  session,
  peer,
  peerRoleLabel,
  viewerRole,
  onClose,
  onReactivated,
}: ReactivateCancelledSessionModalProps) => {
  const canReopenListing =
    viewerRole === "student" &&
    Boolean(session.listingId) &&
    session.listingType !== "teach" &&
    session.listingStatus !== "completed" &&
    session.listingStatus !== "taken_down";

  const canReschedule =
    session.listingStatus !== "completed" && session.listingStatus !== "taken_down";

  const defaultMode: ReactivateSessionMode = canReopenListing
    ? "reopen_listing"
    : "reschedule_session";

  const { todayIso } = getPresetDates();
  const initialDate =
    session.scheduledDate && session.scheduledDate >= todayIso ? session.scheduledDate : todayIso;
  const matchedSlot = TIME_SLOTS_META.find(
    (item) => item.value.toLowerCase() === (session.timeSlot || "").toLowerCase(),
  );

  const [mode, setMode] = useState<ReactivateSessionMode>(defaultMode);
  const [scheduledDate, setScheduledDate] = useState(initialDate);
  const [timeSlot, setTimeSlot] = useState<string>(matchedSlot?.value ?? "Evening");
  const [startTime, setStartTime] = useState(session.startTime || "18:00");
  const [durationMinutes, setDurationMinutes] = useState(session.durationMinutes || 60);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cancelledByLabel = getCancelledByLabel(session, peer, viewerRole);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "reschedule_session") {
      if (!scheduledDate) {
        setError("Please select a new date to reactivate this session.");
        return;
      }
      if (!startTime || !computeEndTime24(startTime, durationMinutes)) {
        setError("Select a valid start time and duration finishing before midnight.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = await sessionBookingService.reactivateSession(
        session.id,
        mode === "reopen_listing"
          ? { mode: "reopen_listing" }
          : {
              mode: "reschedule_session",
              scheduledDate,
              timeSlot,
              startTime,
              durationMinutes,
              note: note.trim() || undefined,
            },
      );
      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onReactivated(result);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to reactivate cancelled session."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reactivate-cancelled-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <RefreshCw size={19} />
            </div>
            <div>
              <h2
                id="reactivate-cancelled-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                Activate Cancelled Session?
              </h2>
              <p className="text-xs text-slate-500">
                Choose whether to move this back to active or keep it in Past Sessions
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

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                    {peerRoleLabel}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{peer.fullName}</p>
                  <p className="mt-0.5 text-xs font-semibold text-indigo-600">{session.topic}</p>
                </div>
                {cancelledByLabel && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700">
                    {cancelledByLabel}
                  </span>
                )}
              </div>
              {session.rejectionReason && (
                <p className="mt-2.5 rounded-lg border border-rose-100 bg-white px-3 py-2 text-xs text-slate-600">
                  <strong>Reason:</strong> {session.rejectionReason}
                </p>
              )}
            </div>

            {!canReschedule && !canReopenListing ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-800">
                This linked listing is completed or restricted and cannot be reactivated.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {canReopenListing && (
                    <button
                      type="button"
                      onClick={() => setMode("reopen_listing")}
                      className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition ${
                        mode === "reopen_listing"
                          ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                          : "border-slate-200 bg-white hover:border-indigo-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-700">
                        <Globe size={15} />
                        <span>Activate Learning Request</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Removes this from Past Sessions and puts your request back into My Active
                        Requests &amp; Skill Exchange.
                      </p>
                    </button>
                  )}

                  {canReschedule && (
                    <button
                      type="button"
                      onClick={() => setMode("reschedule_session")}
                      className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition ${
                        mode === "reschedule_session"
                          ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                          : "border-slate-200 bg-white hover:border-indigo-200"
                      } ${!canReopenListing ? "sm:col-span-2" : ""}`}
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700">
                        <CalendarCheck size={15} />
                        <span>Reschedule with {peer.fullName}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Moves this session out of Past Sessions and re-proposes a new time in
                        Active / Upcoming.
                      </p>
                    </button>
                  )}
                </div>

                {mode === "reschedule_session" && canReschedule && (
                  <div className="flex flex-col gap-4 border-t border-slate-100 pt-4">
                    <CalendarDatePicker
                      label="Choose New Session Date *"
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
                      <label
                        htmlFor="reactivate-note"
                        className="mb-1.5 block text-xs font-bold text-slate-700"
                      >
                        Message to {peerRoleLabel} (Optional)
                      </label>
                      <textarea
                        id="reactivate-note"
                        rows={2}
                        maxLength={1000}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder="Suggest why this new slot works..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Keep in Past Sessions
            </button>

            {(canReopenListing || canReschedule) && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <RefreshCw size={16} />
                )}
                <span>
                  {mode === "reopen_listing"
                    ? "Activate & Move to Active"
                    : "Reschedule & Move to Active"}
                </span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
