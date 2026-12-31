import { AlertCircle, CheckCircle2, FileText, Loader2, X } from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SessionProposalDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import { formatDisplayDate, formatTime12h } from "../../utils/schedule.utils";

interface CompleteSessionModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  peerRoleLabel: string;
  onClose: () => void;
  onCompleted: (details: SessionProposalDetails) => void;
}

export const CompleteSessionModal = ({
  session,
  peer,
  peerRoleLabel,
  onClose,
  onCompleted,
}: CompleteSessionModalProps) => {
  const [sessionNotes, setSessionNotes] = useState(session.sessionNotes || "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const updated = await sessionBookingService.completeSession(session.id, {
        sessionNotes: sessionNotes.trim() || undefined,
      });
      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onCompleted(updated);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to complete session."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-session-modal-title"
    >
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={19} />
            </div>
            <div>
              <h2
                id="complete-session-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                Complete 1-on-1 Session
              </h2>
              <p className="text-xs text-slate-500">
                Mark this session as finished and optionally save session summary notes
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

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4 px-6 py-5">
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
              <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                {formatDisplayDate(session.scheduledDate)} · {formatTime12h(session.startTime)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="complete-session-notes"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <FileText size={13} className="text-indigo-500" />
              <span>Session Notes &amp; Key Takeaways (Optional)</span>
            </label>
            <textarea
              id="complete-session-notes"
              rows={4}
              maxLength={4000}
              value={sessionNotes}
              onChange={(event) => setSessionNotes(event.target.value)}
              placeholder="Summarize topics covered, resources shared, or next steps for practice..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Not Yet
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
              <span>Mark Completed</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
