import { TrendingUp } from "lucide-react";

export const RevenueSessionChart = () => {
  return (
    <div className="dashboard-card">
      <div className="card-header-row">
        <div>
          <h3 className="card-heading">
            <TrendingUp size={18} strokeWidth={2.3} style={{ color: "#6366f1" }} />
            <span>Revenue &amp; Session Volume</span>
          </h3>
          <span style={{ fontSize: "0.76rem", color: "var(--admin-text-dim)" }}>
            Daily session bookings vs. total transaction volume (₹)
          </span>
        </div>
      </div>

      <div
        style={{
          height: 210,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          color: "var(--admin-text-dim)",
          textAlign: "center",
          padding: "1rem",
        }}
      >
        <TrendingUp size={28} />
        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
          No revenue or session volume data yet
        </span>
        <span style={{ fontSize: "0.76rem" }}>
          Connect the Session and Payment services to populate this chart.
        </span>
      </div>
    </div>
  );
};