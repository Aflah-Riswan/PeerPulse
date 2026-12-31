import { AlertCircle, Loader2, X, XCircle } from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SessionProposalDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";

interface RejectSessionModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  mode: "reject" | "decline" | "cancel";
  onClose: () => void;
  onCompleted: (details: SessionProposalDetails) => void;
}

const PRESET_REASONS: Record<RejectSessionModalProps["mode"], string[]> = {
  reject: [
    "Schedule conflict at the requested time slot.",
    "Topic is outside my current teaching focus.",
    "Reached maximum weekly student capacity.",
    "Please suggest an alternate slot next week.",
  ],
  decline: [
    "Found another mentor or schedule that fits better.",
    "Proposed time does not work for my schedule.",
    "Need to reschedule for a later week.",
  ],
  cancel: [
    "Schedule changed — proposing a new time later.",
    "Unexpected conflict came up at that time.",
  ],
};

export const RejectSessionModal = ({
  session,
  peer,
  mode,
  onClose,
  onCompleted,
}: RejectSessionModalProps) => {
  const isCancel = mode === "cancel";
  const presets = PRESET_REASONS[mode];
  const [reason, setReason] = useState(presets[0] ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title =
    mode === "reject"
      ? "Reject Student Request"
      : mode === "decline"
        ? "Decline Teaching Offer"
        : session.status === "pending"
          ? "Withdraw Proposal"
          : "Cancel Session";

  const submitLabel =
    mode === "reject"
      ? "Reject Request"
      : mode === "decline"
        ? "Decline Offer"
        : session.status === "pending"
          ? "Withdraw"
          : "Confirm Cancel";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!isCancel && reason.trim().length < 3) {
      setError("Please enter a brief explanation (at least 3 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = isCancel
        ? await sessionBookingService.cancelSession(session.id, reason.trim() || undefined)
        : await sessionBookingService.rejectSession(session.id, reason.trim());

      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onCompleted(updated);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update session status."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-session-modal-title"
    >
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <XCircle size={19} />
            </div>
            <div>
              <h2 id="reject-session-modal-title" className="text-base font-extrabold text-slate-900">
                {title}
              </h2>
              <p className="text-xs text-slate-500">
                {peer.fullName} · {session.topic}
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

          <div>
            <span className="mb-2 block text-xs font-bold text-slate-700">Quick Presets</span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-left text-[11px] font-semibold transition ${
                    reason === preset
                      ? "border-rose-500 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="reject-reason-text" className="mb-1.5 block text-xs font-bold text-slate-700">
              Reason {isCancel ? "(Optional)" : "*"}
            </label>
            <textarea
              id="reject-reason-text"
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Write a clear explanation..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-rose-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Keep
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}
              <span>{submitLabel}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
