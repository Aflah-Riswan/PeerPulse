import { AlertCircle, Loader2, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SessionDisputeDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";

interface ReportAbuseModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  onClose: () => void;
  onReported: (dispute: SessionDisputeDetails) => void;
}

const ABUSE_REASONS = [
  "Harassment or Abusive Behavior",
  "Inappropriate Content or Language",
  "No-Show / Deliberate Session Disruption",
  "Spam / Off-Platform Payment Scam",
  "Unauthorized Recording or Privacy Issue",
  "Other Misconduct",
] as const;

export const ReportAbuseModal = ({
  session,
  peer,
  onClose,
  onReported,
}: ReportAbuseModalProps) => {
  const [reason, setReason] = useState<string>(ABUSE_REASONS[0]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (description.trim().length < 10) {
      setError("Please describe what happened in at least 10 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const dispute = await sessionBookingService.reportSessionAbuse(session.id, {
        reason,
        complaintDescription: description.trim(),
      });
      onReported(dispute);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to submit abuse report."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-abuse-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ShieldAlert size={19} />
            </div>
            <div>
              <h2 id="report-abuse-modal-title" className="text-base font-extrabold text-slate-900">
                Report Abuse or Misconduct
              </h2>
              <p className="text-xs text-slate-500">
                Session with {peer.fullName} · {session.topic}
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

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="flex flex-col gap-4 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <span className="mb-2 block text-xs font-bold text-slate-700">Reason *</span>
            <div className="flex flex-wrap gap-1.5">
              {ABUSE_REASONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setReason(option)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-left text-[11px] font-semibold transition ${
                    reason === option
                      ? "border-rose-500 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="report-abuse-details"
              className="mb-1.5 block text-xs font-bold text-slate-700"
            >
              Incident Details *
            </label>
            <textarea
              id="report-abuse-details"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explain what happened during the session. Reports are confidential and reviewed by PeerPulse moderators..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-rose-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <ShieldAlert size={15} />
              )}
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
