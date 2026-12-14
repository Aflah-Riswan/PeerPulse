import { Inbox, Trash2 } from "lucide-react";
import type { UserActiveSession } from "../../../../types/admin.types";
import { formatCurrency } from "../../../../utils/format.utils";

interface UserActiveContentTabProps {
  items: UserActiveSession[];
}

export const UserActiveContentTab = ({ items }: UserActiveContentTabProps) => {
  if (items.length === 0) {
    return (
      <div
        style={{
          padding: "2.5rem 1rem",
          textAlign: "center",
          color: "var(--admin-text-dim)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <Inbox size={28} />
        <span style={{ fontSize: "0.84rem" }}>
          No active listings or requests currently live.
        </span>
      </div>
    );
  }

  return (
    <div className="mini-content-list">
      {items.map((item) => (
        <div key={item.sessionId} className="mini-content-card">
          <div>
            <div className="mini-content-title">{item.sessionTitle}</div>
            <div className="mini-content-meta">
              <span className="skill-pill-sm">
                {item.sessionType === "offer"
                  ? "Teaching Offer"
                  : "Learning Request"}
              </span>
              <span>•</span>
              <span style={{ color: "var(--admin-success)", fontWeight: 700 }}>
                {formatCurrency(item.sessionPrice)}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn-mini-delete"
            title="Delete listing if it violates rules"
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      ))}
    </div>
  );
};