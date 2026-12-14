import {
  ArrowRight,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  Star,
  Timer,
  Video,
  X,
} from "lucide-react";
import type { PayoutAlertItem } from "../../../types/dashboard.types";

interface PayoutDetailModalProps {
  payout: PayoutAlertItem | null;
  onClose: () => void;
}

export const PayoutDetailModal = ({
  payout,
  onClose,
}: PayoutDetailModalProps) => {
  if (!payout) return null;

  return (
    <div
      className="admin-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="admin-modal-card"
        style={{ maxWidth: 620 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payoutModalTitle"
      >
        <div className="admin-modal-header">
          <div>
            <div className="admin-modal-title" id="payoutModalTitle">
              <CreditCard size={20} style={{ color: "var(--admin-success)" }} />
              <span>Session Payout Details</span>
            </div>
            <div className="admin-modal-sub">
              Auto-Generated Escrow Settlement • Room {payout.roomId}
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
          {/* 1. Student & Mentor Flow */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              background: "var(--admin-input-bg)",
              border: "1px solid var(--admin-border-subtle)",
              borderRadius: "var(--admin-radius)",
              padding: "0.85rem 1rem",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <img
                src={payout.studentAvatar}
                alt={payout.student}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1.5px solid var(--admin-border)",
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    color: "var(--admin-text-dim)",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  Student
                </div>
                <div
                  style={{
                    fontSize: "0.92rem",
                    fontWeight: 700,
                    color: "var(--admin-text-main)",
                  }}
                >
                  {payout.student}
                </div>
              </div>
            </div>

            <ArrowRight size={18} style={{ color: "var(--admin-text-dim)" }} />

            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <img
                src={payout.mentorAvatar}
                alt={payout.mentor}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1.5px solid var(--admin-success)",
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    color: "var(--admin-text-dim)",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  Mentor (Payee)
                </div>
                <div
                  style={{
                    fontSize: "0.92rem",
                    fontWeight: 700,
                    color: "var(--admin-text-main)",
                  }}
                >
                  {payout.mentor}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Session Summary Details */}
          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--admin-text-main)",
                marginBottom: "0.4rem",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <Video size={15} style={{ color: "#60a5fa" }} />
              <span>Session Summary Details:</span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "0.6rem",
                fontSize: "0.8rem",
                background: "var(--admin-input-bg)",
                border: "1px solid var(--admin-border-subtle)",
                borderRadius: "var(--admin-radius)",
                padding: "0.85rem 1rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Timer size={14} style={{ color: "var(--admin-text-dim)" }} />
                <span style={{ color: "var(--admin-text-dim)" }}>Duration:</span>
                <strong style={{ color: "var(--admin-text-main)" }}>
                  {payout.duration}
                </strong>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Calendar size={14} style={{ color: "var(--admin-text-dim)" }} />
                <span style={{ color: "var(--admin-text-dim)" }}>Date:</span>
                <strong style={{ color: "var(--admin-text-main)" }}>
                  {payout.date}
                </strong>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Clock size={14} style={{ color: "var(--admin-text-dim)" }} />
                <span style={{ color: "var(--admin-text-dim)" }}>Time:</span>
                <strong style={{ color: "var(--admin-text-main)" }}>
                  {payout.time}
                </strong>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <CheckCircle size={14} style={{ color: "var(--admin-text-dim)" }} />
                <span style={{ color: "var(--admin-text-dim)" }}>Status:</span>
                <span style={{ color: "#10b981", fontWeight: 700 }}>
                  {payout.status}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Student Review */}
          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--admin-text-main)",
                marginBottom: "0.4rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Star size={15} style={{ color: "#f59e0b" }} />
                <span>Student Review:</span>
              </div>
              <div className="payout-star-rating">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={14}
                    fill={idx < Math.floor(payout.starsCount) ? "#f59e0b" : "none"}
                    stroke="#f59e0b"
                  />
                ))}
                <span style={{ marginLeft: "0.25rem" }}>{payout.rating}</span>
              </div>
            </div>
            <div className="payout-feedback-quote">"{payout.feedback}"</div>
          </div>

          {/* 4. Total Payout Amount */}
          <div
            style={{
              background: "rgba(16, 185, 129, 0.08)",
              border: "1px solid rgba(16, 185, 129, 0.28)",
              borderRadius: "var(--admin-radius)",
              padding: "0.85rem 1.15rem",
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
                Total Payout Amount
              </div>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--admin-text-muted)",
                  marginTop: "0.15rem",
                }}
              >
                Automated transfer ready via Stripe / Razorpay
              </div>
            </div>
            <div
              style={{
                fontSize: "1.45rem",
                fontWeight: 800,
                color: "var(--admin-success)",
              }}
            >
              {payout.amount} Payout
            </div>
          </div>
        </div>

        <div className="admin-modal-footer">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={onClose}
          >
            <span>Cancel</span>
          </button>
          <button
            type="button"
            className="btn-admin-approve"
            style={{
              background: "#10b981",
              color: "#fff",
              border: "none",
              padding: "0.65rem 1.4rem",
              fontSize: "0.88rem",
              fontWeight: 800,
            }}
            onClick={onClose}
          >
            <CheckCircle size={16} />
            <span>Accept Payment to Mentor</span>
          </button>
        </div>
      </div>
    </div>
  );
};
