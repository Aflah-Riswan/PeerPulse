import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  FileText,
  Loader2,
  Pencil,
  Sparkles,
  Star,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SessionProposalDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import { formatDate } from "../../utils/format.utils";
import { getCancelledByLabel } from "../../utils/session.utils";

interface SessionNotesModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  peerRoleLabel: string;
  viewerRole?: "student" | "mentor";
  onClose: () => void;
  onNotesSaved?: (updated: SessionProposalDetails) => void;
}

export const SessionNotesModal = ({
  session,
  peer,
  peerRoleLabel,
  viewerRole,
  onClose,
  onNotesSaved,
}: SessionNotesModalProps) => {
  const cancelledByLabel = getCancelledByLabel(session, peer, viewerRole);
  const canEditNotes =
    session.status === "scheduled" ||
    session.status === "live" ||
    session.status === "completed";

  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [draftNotes, setDraftNotes] = useState(session.sessionNotes || "");
  const [notesError, setNotesError] = useState<string | null>(null);
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const handleSaveNotes = async () => {
    setNotesError(null);
    setIsSavingNotes(true);
    try {
      const updated = await sessionBookingService.updateSessionNotes(session.id, {
        sessionNotes: draftNotes.trim(),
      });
      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      setIsEditingNotes(false);
      onNotesSaved?.(updated);
    } catch (err) {
      setNotesError(getErrorMessage(err, "Failed to save session notes."));
    } finally {
      setIsSavingNotes(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-notes-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <FileText size={19} />
            </div>
            <div>
              <h2 id="session-notes-modal-title" className="text-base font-extrabold text-slate-900">
                {session.topic}
              </h2>
              <p className="text-xs text-slate-500">
                {peerRoleLabel}: {peer.fullName} · {session.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close session details"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5 text-sm">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Calendar size={14} className="text-indigo-500" />
              <span>Date: {session.scheduledDate ? formatDate(session.scheduledDate) : "Flexible"}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Clock size={14} className="text-indigo-500" />
              <span>
                {session.startTime && session.endTime
                  ? `${session.startTime} - ${session.endTime}`
                  : session.timeSlot}{" "}
                ({session.durationMinutes} mins)
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <User size={14} className="text-indigo-500" />
              <span>
                Pricing: {session.pricingType === "free" ? "Free" : `₹${session.feeAmountInr}`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className={cancelledByLabel ? "" : "capitalize"}>
                Status: {cancelledByLabel ?? session.status}
              </span>
            </div>
          </div>

          {session.studentNote && (
            <div className="flex flex-col gap-1.5">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Student Note
              </h3>
              <p className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700">
                {session.studentNote}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Session Notes
              </h3>
              {canEditNotes && !isEditingNotes && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftNotes(session.sessionNotes || "");
                    setNotesError(null);
                    setIsEditingNotes(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil size={11} />
                  <span>{session.sessionNotes ? "Edit Notes" : "Add Notes"}</span>
                </button>
              )}
            </div>

            {notesError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{notesError}</span>
              </div>
            )}

            {isEditingNotes ? (
              <div className="flex flex-col gap-2.5">
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={draftNotes}
                  onChange={(event) => setDraftNotes(event.target.value)}
                  placeholder="Write session summary, key concepts, code snippets, or homework..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSavingNotes}
                    onClick={() => {
                      setIsEditingNotes(false);
                      setNotesError(null);
                    }}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSavingNotes}
                    onClick={() => void handleSaveNotes()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {isSavingNotes ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Check size={12} />
                    )}
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            ) : session.sessionNotes ? (
              <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700">
                {session.sessionNotes}
              </p>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-500">
                No session notes recorded yet.
              </p>
            )}
          </div>

          {session.assignedAiTopics.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
                <Sparkles size={13} className="text-amber-500" />
                <span>Assigned AI Topics</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {session.assignedAiTopics.map((item) => (
                  <span
                    key={`${item.topic}-${item.assignedAt}`}
                    className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                  >
                    {item.topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {session.review && (
            <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 uppercase">Session Review</span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span>{session.review.rating.toFixed(1)}</span>
                </span>
              </div>
              {session.review.comment && (
                <p className="text-sm text-slate-700">"{session.review.comment}"</p>
              )}
              {session.review.compliments.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {session.review.compliments.map((compliment) => (
                    <span
                      key={compliment}
                      className="rounded-full border border-amber-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
                    >
                      {compliment}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {(cancelledByLabel || session.rejectionReason) && (
            <div className="flex flex-col gap-1 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              {cancelledByLabel && (
                <div>
                  <strong>Cancellation:</strong> {cancelledByLabel}
                </div>
              )}
              {session.rejectionReason && (
                <div>
                  <strong>Rejection / Cancellation Note:</strong> {session.rejectionReason}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
