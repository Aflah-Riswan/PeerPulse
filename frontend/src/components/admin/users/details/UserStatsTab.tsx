import {
  CheckCircle,
  Coins,
  OctagonAlert,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import type { AdminUserDetails } from "../../../../types/admin.types";
import { formatCurrency } from "../../../../utils/format.utils";

interface UserStatsTabProps {
  details: AdminUserDetails;
}

export const UserStatsTab = ({ details }: UserStatsTabProps) => {
  return (
    <>
      <div className="user-stats-grid">
        <div className="user-stat-card">
          <div className="stat-card-title">
            <ShoppingBag size={14} style={{ color: "#60a5fa" }} />
            <span>Total Spent (Student)</span>
          </div>
          <div className="stat-card-val">
            {formatCurrency(details.stats.spent)}
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-card-title">
            <Coins size={14} style={{ color: "#10b981" }} />
            <span>Total Earned (Mentor)</span>
          </div>
          <div className="stat-card-val" style={{ color: "#10b981" }}>
            {formatCurrency(details.stats.earned)}
          </div>
        </div>

        <div
          className={`user-stat-card ${
            details.stats.oneStarReviews > 0 ? "user-stat-flagged" : ""
          }`}
        >
          <div className="stat-card-title">
            <OctagonAlert size={14} style={{ color: "#ef4444" }} />
            <span>1-Star Reviews Received</span>
          </div>
          <div className="stat-card-val">
            {details.stats.oneStarReviews} Review
            {details.stats.oneStarReviews === 1 ? "" : "s"}
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-card-title">
            <CheckCircle size={14} style={{ color: "var(--admin-primary)" }} />
            <span>Session Completion</span>
          </div>
          <div className="stat-card-val">{details.stats.completionRate}%</div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "0.75rem",
          marginBottom: "0.9rem",
        }}
      >
        <div className="user-stat-card">
          <div className="stat-card-title"><span>Reputation Score</span></div>
          <div className="stat-card-val">{details.reputationScore}</div>
        </div>
        <div className="user-stat-card">
          <div className="stat-card-title"><span>Attendance Rate</span></div>
          <div className="stat-card-val">{details.attendanceRate}%</div>
        </div>
        <div className="user-stat-card">
          <div className="stat-card-title"><span>Average AI Score</span></div>
          <div className="stat-card-val">{details.averageAiScore}</div>
        </div>
        <div className="user-stat-card">
          <div className="stat-card-title"><span>Free Sessions Progress</span></div>
          <div className="stat-card-val">
            {details.freeSessionCount} / {details.freeSessionTarget}
          </div>
        </div>
      </div>

      <div
        style={{
          background: "var(--admin-input-bg)",
          border: "1px solid var(--admin-border-subtle)",
          borderRadius: "var(--admin-radius)",
          padding: "0.85rem 1rem",
          fontSize: "0.82rem",
          color: "var(--admin-text-muted)",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            color: "var(--admin-text-main)",
            marginBottom: "0.25rem",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <Wallet size={15} style={{ color: "var(--admin-success)" }} />
          <span>Current Wallet Balance</span>
        </div>
        <div>
          Available funds held in user wallet:{" "}
          <strong style={{ color: "var(--admin-text-main)" }}>
            {formatCurrency(details.walletBalance)}
          </strong>
          .
        </div>
      </div>

      {details.moderation.adminNote && (
        <div
          style={{
            marginTop: "0.85rem",
            background: "var(--admin-input-bg)",
            border: "1px solid var(--admin-border-subtle)",
            borderRadius: "var(--admin-radius)",
            padding: "0.85rem 1rem",
            fontSize: "0.82rem",
            color: "var(--admin-text-muted)",
          }}
        >
          <div style={{ fontWeight: 700, color: "var(--admin-text-main)", marginBottom: "0.2rem" }}>
            Admin Note
          </div>
          <div>{details.moderation.adminNote}</div>
        </div>
      )}
    </>
  );
};