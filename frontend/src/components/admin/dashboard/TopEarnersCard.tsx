import { Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import type { TopEarnerItem } from "../../../types/dashboard.types";

interface TopEarnersCardProps {
  earners: TopEarnerItem[];
}

const RANK_COLORS: Record<number, string> = {
  1: "#fbbf24",
  2: "#cbd5e1",
  3: "#d97706",
};

export const TopEarnersCard = ({ earners }: TopEarnersCardProps) => {
  return (
    <div className="dashboard-card">
      <div className="card-header-row">
        <div>
          <h3 className="card-heading">
            <Trophy size={18} strokeWidth={2.2} style={{ color: "#f59e0b" }} />
            <span>Top Earners This Month</span>
          </h3>
          <span style={{ fontSize: "0.76rem", color: "var(--admin-text-dim)" }}>
            Highest transaction volume mentors
          </span>
        </div>
        <Link
          to="/admin/users"
          style={{
            fontSize: "0.76rem",
            color: "var(--admin-primary)",
            fontWeight: 700,
          }}
        >
          View All
        </Link>
      </div>

      {earners.length === 0 ? (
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
          <Trophy size={26} />
          <span style={{ fontSize: "0.82rem" }}>
            No earnings data recorded yet.
          </span>
        </div>
      ) : (
        <div className="leaderboard-list">
          {earners.map((earner) => (
            <Link
              key={earner.rank}
              to="/admin/users"
              className="leaderboard-row"
              title="Click to view profile in User Management"
            >
              <div className="leaderboard-left">
                <span
                  className="leaderboard-rank"
                  style={
                    RANK_COLORS[earner.rank]
                      ? { color: RANK_COLORS[earner.rank] }
                      : undefined
                  }
                >
                  {earner.rank}
                </span>
                <img
                  src={earner.avatar}
                  alt={earner.name}
                  className="leaderboard-avatar"
                />
                <div>
                  <div className="leaderboard-name">{earner.name}</div>
                  <div className="leaderboard-role">{earner.role}</div>
                </div>
              </div>
              <div className="leaderboard-earned">{earner.earned}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};