import { Calendar, TrendingUp, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminDashboardUserGrowth } from "../../../types/dashboard.types";

interface UserGrowthChartCardProps {
  userGrowth: AdminDashboardUserGrowth | null;
  totalUsers: number;
  isLoading: boolean;
}

const formatShortDate = (isoDate: string): string => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

export const UserGrowthChartCard = ({
  userGrowth,
  totalUsers,
  isLoading,
}: UserGrowthChartCardProps) => {
  const series = userGrowth?.series ?? [];

  return (
    <div className="dashboard-card" style={{ width: "100%" }}>
      <div
        className="card-header-row"
        style={{ flexWrap: "wrap", gap: "1rem" }}
      >
        <div>
          <h2 className="card-heading" style={{ fontSize: "1.05rem" }}>
            <TrendingUp
              size={18}
              strokeWidth={2.3}
              style={{ color: "#6366f1" }}
            />
            <span>User Growth &amp; Registrations (Last 30 Days)</span>
          </h2>
          <span style={{ fontSize: "0.78rem", color: "var(--admin-text-dim)" }}>
            Daily registration velocity and verified mentor sign-ups
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.65rem",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.25rem 0.6rem",
              borderRadius: 999,
              background: "rgba(16, 185, 129, 0.12)",
              color: "#10b981",
              fontSize: "0.75rem",
              fontWeight: 700,
              border: "1px solid rgba(16, 185, 129, 0.28)",
            }}
          >
            <TrendingUp size={13} />{" "}
            {userGrowth
              ? `+${userGrowth.totalLast30Days} New Users (+${userGrowth.growthPercent}%)`
              : "Loading..."}
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.25rem 0.6rem",
              borderRadius: 999,
              background: "var(--admin-input-bg)",
              color: "var(--admin-text-muted)",
              fontSize: "0.75rem",
              fontWeight: 600,
              border: "1px solid var(--admin-border-subtle)",
            }}
          >
            <Calendar size={13} /> Avg. {userGrowth?.avgPerDay ?? 0} / Day
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.25rem 0.6rem",
              borderRadius: 999,
              background: "var(--admin-input-bg)",
              color: "var(--admin-text-muted)",
              fontSize: "0.75rem",
              fontWeight: 600,
              border: "1px solid var(--admin-border-subtle)",
            }}
          >
            <Zap size={13} /> Peak: {userGrowth?.peakCount ?? 0} Sign-ups
          </span>
        </div>
      </div>

      <div
        className="chart-legend-row"
        style={{
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          paddingTop: "0.25rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: "#6366f1" }} />
            <span style={{ color: "var(--admin-text-main)" }}>
              Daily New Registrations
            </span>
          </div>
          <div className="legend-item">
            <span className="legend-dot legend-green" />
            <span style={{ color: "var(--admin-text-main)" }}>
              Verified Mentors
            </span>
          </div>
        </div>
        <div
          style={{
            fontSize: "0.75rem",
            color: "var(--admin-text-dim)",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          Active Baseline: {totalUsers.toLocaleString("en-IN")} Members
        </div>
      </div>

      <div style={{ width: "100%", height: 220 }}>
        {isLoading && series.length === 0 ? (
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--admin-text-dim)",
              fontSize: "0.82rem",
            }}
          >
            Loading growth data...
          </div>
        ) : series.length === 0 ? (
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--admin-text-dim)",
              fontSize: "0.82rem",
            }}
          >
            No growth data available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="userGrowthAreaGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--admin-border-subtle)"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={(value) => formatShortDate(String(value))}
                minTickGap={28}
                tick={{ fill: "var(--admin-text-dim)", fontSize: 11 }}
                axisLine={{ stroke: "var(--admin-border)" }}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--admin-text-dim)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                labelFormatter={(label) => formatShortDate(String(label ?? ""))}
                contentStyle={{
                  backgroundColor: "var(--admin-card-bg)",
                  border: "1px solid var(--admin-border)",
                  borderRadius: "10px",
                  fontSize: "0.8rem",
                  color: "var(--admin-text-main)",
                }}
                itemStyle={{ color: "var(--admin-text-main)" }}
                labelStyle={{
                  color: "var(--admin-text-muted)",
                  fontWeight: 700,
                  marginBottom: 4,
                }}
              />

              <Area
                type="monotone"
                dataKey="registrations"
                name="New Registrations"
                stroke="#6366f1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#userGrowthAreaGrad)"
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="verifiedMentors"
                name="Verified Mentors"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="none"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
