import {
  AlertCircle,
  IndianRupee,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import type { AdminDashboardMetrics } from "../../../types/dashboard.types";
import { formatCurrency } from "../../../utils/format.utils";

interface DashboardMetricsRowProps {
  metrics: AdminDashboardMetrics | null;
  isLoading: boolean;
}

export const DashboardMetricsRow = ({
  metrics,
  isLoading,
}: DashboardMetricsRowProps) => {
  const placeholder = isLoading ? "—" : "0";

  return (
    <section className="metrics-grid-row">
      <div className="metric-card">
        <div className="metric-card-top">
          <span className="metric-card-title">Total Users</span>
          <div className="metric-icon-wrap">
            <Users size={18} strokeWidth={2.2} />
          </div>
        </div>
        <div className="metric-large-num">
          {metrics ? metrics.totalUsers.toLocaleString("en-IN") : placeholder}
        </div>
        <div className="metric-subtext trend-up">
          <TrendingUp size={14} strokeWidth={2.4} />
          <span>
            {metrics
              ? `+${metrics.newUsersThisWeek.toLocaleString("en-IN")} this week`
              : "Loading..."}
          </span>
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-card-top">
          <span className="metric-card-title">Platform Revenue</span>
          <div className="metric-icon-wrap" style={{ color: "#10b981" }}>
            <IndianRupee size={18} strokeWidth={2.2} />
          </div>
        </div>
        <div className="metric-large-num">
          {metrics ? formatCurrency(metrics.platformRevenue) : formatCurrency(0)}
        </div>
        <div className="metric-subtext">
          <span>Payment service not connected yet</span>
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-card-top">
          <span className="metric-card-title">Active Live Sessions</span>
          <div className="metric-icon-wrap" style={{ color: "#60a5fa" }}>
            <Video size={18} strokeWidth={2.2} />
          </div>
        </div>
        <div className="metric-large-num">
          {metrics ? metrics.activeLiveSessions : placeholder}
        </div>
        <div className="metric-subtext">
          <span>Session service not connected yet</span>
        </div>
      </div>

      <div className="metric-card card-action-needed">
        <div className="metric-card-top">
          <span className="metric-card-title" style={{ color: "#f87171" }}>
            Action Required
          </span>
          <div className="metric-icon-wrap">
            <AlertCircle size={18} strokeWidth={2.2} />
          </div>
        </div>
        <div className="metric-large-num">
          {metrics ? metrics.actionRequiredCount : placeholder}
        </div>
        <div className="metric-subtext" style={{ color: "#fca5a5" }}>
          <span>
            {metrics
              ? `${metrics.pendingVerificationsCount} pending ID verification${metrics.pendingVerificationsCount === 1 ? "" : "s"}`
              : "Disputes, Verifications & Payouts"}
          </span>
        </div>
      </div>
    </section>
  );
};