import { useState, type FormEvent } from "react";
import { AlertTriangle, Ban, CheckCircle, PauseCircle, X } from "lucide-react";
import { MODERATION_ACTION_META } from "../../../constants/admin.constants";
import type { AdminUser } from "../../../types/admin.types";
import type {
  ApplyModerationPayload,
  ModerationAction,
} from "../../../types/moderation.types";


interface ModerationActionModalProps {
  user: AdminUser;
  action: ModerationAction;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (payload: ApplyModerationPayload) => Promise<void>;
}

export const ModerationActionModal = ({
  user,
  action,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: ModerationActionModalProps) => {
  const [reason, setReason] = useState("");
  const [suspendedUntil, setSuspendedUntil] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const config = MODERATION_ACTION_META[action];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedReason = reason.trim();
    if (trimmedReason.length < 3) {
      setLocalError("Reason must be at least 3 characters.");
      return;
    }
    const payload: ApplyModerationPayload = {
      action,
      reason: trimmedReason,
    };
    if (action === "suspended") {
      if (!suspendedUntil) {
        setLocalError("Suspension end date is required.");
        return;
      }
      const parsedDate = new Date(suspendedUntil);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
        setLocalError("Suspension end date must be in the future.");
        return;
      }
      payload.suspendedUntil = parsedDate.toISOString();
    }
    setLocalError(null);
    await onConfirm(payload);
  };

  const displayError = localError || error;

  const renderIcon = () => {
    if (action === "warning") return <AlertTriangle size={20} style={{ color: config.color }} />;
    if (action === "suspended") return <PauseCircle size={20} style={{ color: config.color }} />;
    if (action === "activated") return <CheckCircle size={20} style={{ color: config.color }} />;
    return <Ban size={20} style={{ color: config.color }} />;
  };

  return (
    <div
      className="admin-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="admin-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="moderationModalTitle"
      >
        <div className="admin-modal-header">
          <div>
            <div className="admin-modal-title" id="moderationModalTitle">
              {renderIcon()}
              <span>{config.modalTitle}</span>
            </div>
            <div className="admin-modal-sub">
              {user.fullName} • {user.email}
            </div>
          </div>
          <button
            type="button"
            className="btn-close-admin-modal"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div
            className="admin-modal-body"
            style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
          >
            {action === "suspended" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <label
                  htmlFor="suspendedUntilInput"
                  style={{ fontSize: "0.8rem", fontWeight: 600 }}
                >
                  Suspend Until
                </label>
                <input
                  id="suspendedUntilInput"
                  type="datetime-local"
                  className="table-search-input"
                  style={{ paddingLeft: "0.85rem" }}
                  value={suspendedUntil}
                  onChange={(e) => setSuspendedUntil(e.target.value)}
                  required
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <label
                htmlFor="moderationReasonInput"
                style={{ fontSize: "0.8rem", fontWeight: 600 }}
              >
                Reason (saved to moderation history)
              </label>
              <textarea
                id="moderationReasonInput"
                className="table-search-input"
                style={{
                  paddingLeft: "0.85rem",
                  minHeight: "96px",
                  resize: "vertical",
                }}
                placeholder="Explain why this action is being taken..."
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            {displayError && (
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "#ef4444",
                  background: "var(--admin-danger-light)",
                  borderRadius: "var(--admin-radius)",
                  padding: "0.6rem 0.85rem",
                }}
              >
                {displayError}
              </div>
            )}
          </div>

          <div className="admin-modal-footer">
            <button
              type="button"
              className="btn-admin-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={config.btnClass}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Applying..." : config.confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};