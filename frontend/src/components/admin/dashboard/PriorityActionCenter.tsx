import { useState } from "react";
import {
  Calendar,
  CheckCircle,
  Clock,
  Coins,
  DoorOpen,
  Eye,
  FileText,
  Inbox,
  Paperclip,
  Timer,
  Zap,
} from "lucide-react";
import type {
  DisputeCaseItem,
  PayoutAlertItem,
  PendingVerificationItem,
} from "../../../types/dashboard.types";
import { formatDate, getInitials } from "../../../utils/format.utils";

type TriageTab = "disputes" | "verifications" | "payouts";

interface PriorityActionCenterProps {
  disputes: DisputeCaseItem[];
  verifications: PendingVerificationItem[];
  payouts: PayoutAlertItem[];
  onSelectDispute: (item: DisputeCaseItem) => void;
  onSelectVerification: (item: PendingVerificationItem) => void;
  onSelectPayout: (item: PayoutAlertItem) => void;
}

const EmptyTabState = ({ message }: { message: string }) => (
  <div
    style={{
      padding: "2.25rem 1rem",
      textAlign: "center",
      color: "var(--admin-text-dim)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "0.5rem",
    }}
  >
    <Inbox size={28} />
    <span style={{ fontSize: "0.82rem" }}>{message}</span>
  </div>
);

export const PriorityActionCenter = ({
  disputes,
  verifications,
  payouts,
  onSelectDispute,
  onSelectVerification,
  onSelectPayout,
}: PriorityActionCenterProps) => {
  const [activeTab, setActiveTab] = useState<TriageTab>("verifications");

  return (
    <section className="action-center-card">
      <div className="card-header-row">
        <div>
          <h2 className="card-heading" style={{ fontSize: "1.1rem" }}>
            <Zap size={18} strokeWidth={2.3} style={{ color: "#ef4444" }} />
            <span>Priority Action Center</span>
          </h2>
          <span style={{ fontSize: "0.78rem", color: "var(--admin-text-dim)" }}>
            Items requiring immediate review, approval, or intervention
          </span>
        </div>
      </div>

      <div className="action-center-tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === "disputes" ? "active" : ""}`}
          onClick={() => setActiveTab("disputes")}
        >
          <span>Active Disputes</span>
          <span className="tab-count-badge">{disputes.length}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "verifications" ? "active" : ""}`}
          onClick={() => setActiveTab("verifications")}
        >
          <span>ID Verifications</span>
          <span className="tab-count-badge">{verifications.length}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "payouts" ? "active" : ""}`}
          onClick={() => setActiveTab("payouts")}
        >
          <span>Payout Alerts</span>
          <span className="tab-count-badge">{payouts.length}</span>
        </button>
      </div>

      {activeTab === "disputes" && (
        <div className="tab-panel">
          {disputes.length === 0 ? (
            <EmptyTabState message="No active disputes." />
          ) : (
            disputes.map((item) => (
              <div key={item.id} className="action-triage-row">
                <div className="triage-info-group">
                  <div className="triage-parties">
                    <span>{item.student}</span>
                    <span
                      style={{
                        color: "var(--admin-text-dim)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      (Student)
                    </span>
                    <span style={{ color: "var(--admin-text-dim)", fontSize: "0.8rem" }}>
                      vs.
                    </span>
                    <span>{item.mentor}</span>
                    <span
                      style={{
                        color: "var(--admin-text-dim)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      (Mentor)
                    </span>
                  </div>
                  <div className="triage-details">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <DoorOpen size={14} /> Room: <strong>{item.room}</strong>
                    </span>
                    <span>•</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <Calendar size={14} /> {item.date}
                    </span>
                    <span>•</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <Clock size={14} /> {item.time}
                    </span>
                    <span>•</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <Timer size={14} /> {item.duration}
                    </span>
                    <span>•</span>
                    <span style={{ color: "#f87171", fontWeight: 700 }}>
                      Disputed Amount: {item.amount}
                    </span>
                  </div>
                </div>
                <div className="triage-actions-group">
                  <button
                    type="button"
                    className="btn-admin-primary"
                    onClick={() => onSelectDispute(item)}
                  >
                    <FileText size={15} strokeWidth={2.2} />
                    <span>View Full Details</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "verifications" && (
        <div className="tab-panel">
          {verifications.length === 0 ? (
            <EmptyTabState message="No pending ID verifications right now." />
          ) : (
            verifications.map((item) => (
              <div
                key={item.userId}
                className="action-triage-row triage-grid-3cols"
              >
                <div className="triage-info-group">
                  <div className="triage-parties">
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt={item.fullName}
                        className="leaderboard-avatar"
                        style={{ width: 36, height: 36 }}
                      />
                    ) : (
                      <div
                        className="leaderboard-avatar"
                        style={{
                          width: 36,
                          height: 36,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          background: "var(--admin-primary)",
                          color: "#ffffff",
                        }}
                      >
                        {getInitials(item.fullName)}
                      </div>
                    )}
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "var(--admin-text-main)",
                          fontSize: "0.92rem",
                        }}
                      >
                        {item.fullName}
                      </div>
                      <div
                        className="triage-details"
                        style={{ fontSize: "0.75rem", color: "var(--admin-text-dim)" }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                          <Clock size={12} /> Submitted {formatDate(item.submittedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="triage-summary-col">
                  <div className="triage-doc-preview">
                    <span className="pill-doc-count">
                      <Paperclip size={12} strokeWidth={2.2} />{" "}
                      {item.documents.length} Document
                      {item.documents.length === 1 ? "" : "s"} attached
                    </span>
                    <span style={{ fontSize: "0.74rem", color: "var(--admin-text-dim)" }}>
                      {item.email}
                    </span>
                  </div>
                  {item.highlightedSkills.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.73rem",
                          fontWeight: 700,
                          color: "var(--admin-text-dim)",
                        }}
                      >
                        Top Skills:
                      </span>
                      {item.highlightedSkills.slice(0, 3).map((skill) => (
                        <span key={skill} className="skill-pill-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="triage-actions-group" style={{ justifySelf: "end" }}>
                  <button
                    type="button"
                    className="btn-admin-primary"
                    onClick={() => onSelectVerification(item)}
                  >
                    <FileText size={15} strokeWidth={2.2} />
                    <span>View Documents</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "payouts" && (
        <div className="tab-panel">
          {payouts.length === 0 ? (
            <EmptyTabState message="No pending payout alerts." />
          ) : (
            payouts.map((item) => (
              <div key={item.id} className="action-triage-row">
                <div className="triage-info-group">
                  <div className="triage-parties">
                    <span>
                      Student: <strong>{item.student}</strong>
                    </span>
                    <span style={{ color: "var(--admin-text-dim)" }}>•</span>
                    <span>
                      Mentor: <strong>{item.mentor}</strong>
                    </span>
                  </div>
                  <div className="triage-details">
                    <span
                      style={{
                        color: "var(--admin-success)",
                        fontWeight: 800,
                        fontSize: "0.92rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Coins size={15} style={{ color: "var(--admin-success)" }} />
                      {item.amount} Payout
                    </span>
                  </div>
                </div>
                <div className="triage-actions-group">
                  <button
                    type="button"
                    className="btn-admin-secondary"
                    onClick={() => onSelectPayout(item)}
                  >
                    <Eye size={15} strokeWidth={2.2} />
                    <span>View Details</span>
                  </button>
                  <button
                    type="button"
                    className="btn-admin-approve"
                    style={{
                      background: "#10b981",
                      color: "#fff",
                      border: "none",
                      padding: "0.48rem 0.95rem",
                    }}
                  >
                    <CheckCircle size={15} strokeWidth={2.2} />
                    <span>Accept Payment</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};