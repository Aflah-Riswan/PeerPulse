import {
  AlertOctagon,
  Calendar,
  Clock,
  Cpu,
  DoorOpen,
  MessageSquareWarning,
  RotateCcw,
  ShieldAlert,
  Timer,
  X,
} from "lucide-react";
import type { DisputeCaseItem } from "../../../types/dashboard.types";

interface DisputeDetailModalProps {
  dispute: DisputeCaseItem | null;
  onClose: () => void;
}

export const DisputeDetailModal = ({
  dispute,
  onClose,
}: DisputeDetailModalProps) => {
  if (!dispute) return null;

  return (
    <div
      className="admin-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="admin-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disputeModalTitle"
      >
        <div className="admin-modal-header">
          <div>
            <div className="admin-modal-title" id="disputeModalTitle">
              <ShieldAlert size={20} style={{ color: "#ef4444" }} />
              <span>Dispute Case Review</span>
            </div>
            <div className="admin-modal-sub">
              Room {dispute.room} • {dispute.student} (Student) vs.{" "}
              {dispute.mentor} (Mentor)
            </div>
          </div>
          <button
            type="button"
            className="btn-close-admin-modal"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
          {/* Session Snapshot Meta */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              background: "var(--admin-input-bg)",
              border: "1px solid var(--admin-border-subtle)",
              borderRadius: "var(--admin-radius)",
              padding: "0.75rem 1rem",
              fontSize: "0.8rem",
              color: "var(--admin-text-muted)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <DoorOpen size={14} /> Room:{" "}
              <strong style={{ color: "var(--admin-text-main)" }}>{dispute.room}</strong>
            </span>
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <Calendar size={14} /> {dispute.date}
            </span>
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <Clock size={14} /> {dispute.time}
            </span>
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <Timer size={14} /> {dispute.duration}
            </span>
          </div>

          {/* 1. Student Report Statement */}
          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--admin-text-main)",
                marginBottom: "0.4rem",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <MessageSquareWarning size={15} style={{ color: "#f87171" }} />
              <span>Student Report Statement:</span>
            </div>
            <div className="student-report-box">{dispute.studentReport}</div>
          </div>

          {/* 2. AI Automated Safety Scan */}
          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--admin-text-main)",
                marginBottom: "0.4rem",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <Cpu size={15} style={{ color: "#f59e0b" }} />
              <span>AI Automated Safety &amp; Toxicity Scan:</span>
            </div>
            <div className="ai-detected-box">
              <AlertOctagon
                size={20}
                style={{ color: "#ef4444", flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <strong
                  style={{
                    color: "#fecaca",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  ⚠️ {dispute.aiTitle}
                </strong>
                <span>{dispute.aiDesc}</span>
              </div>
            </div>
          </div>

          {/* 3. Total Amount Paid */}
          <div
            style={{
              background: "rgba(99, 102, 241, 0.08)",
              border: "1px solid rgba(99, 102, 241, 0.25)",
              borderRadius: "var(--admin-radius)",
              padding: "0.85rem 1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--admin-text-dim)",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                }}
              >
                Total Amount Paid by Student
              </div>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--admin-text-muted)",
                  marginTop: "0.15rem",
                }}
              >
                Escrow status: Funds currently retained on platform
              </div>
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#10b981" }}>
              {dispute.amount}
            </div>
          </div>
        </div>

        <div className="admin-modal-footer">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={onClose}
          >
            <span>Close File</span>
          </button>
          <button
            type="button"
            className="btn-admin-reject"
            style={{
              background: "#ef4444",
              color: "#fff",
              border: "none",
              padding: "0.55rem 1.15rem",
              fontSize: "0.85rem",
            }}
            onClick={onClose}
          >
            <RotateCcw size={15} />
            <span>Refund Student ({dispute.amount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
