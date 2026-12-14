import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import { MODERATION_ACTION_META } from "../../../../constants/admin.constants";
import type { ModerationHistoryItem } from "../../../../types/moderation.types";
import { formatDateTime } from "../../../../utils/format.utils";

interface UserModerationTabProps {
  history: ModerationHistoryItem[];
  onIssueStrike: () => void;
}

export const UserModerationTab = ({
  history,
  onIssueStrike,
}: UserModerationTabProps) => {
  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.75rem",
        }}
      >
        <span
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "var(--admin-text-dim)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          Audit Log &amp; Infraction Strikes
        </span>
        <button
          type="button"
          className="btn-admin-secondary"
          style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
          onClick={onIssueStrike}
        >
          <AlertTriangle size={13} />
          <span>Issue Strike</span>
        </button>
      </div>

      {history.length === 0 ? (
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
          <ShieldCheck size={28} />
          <span style={{ fontSize: "0.84rem" }}>
            No moderation history recorded for this user.
          </span>
        </div>
      ) : (
        <div className="moderation-log-list">
          {history.map((log) => (
            <div key={log.id} className="moderation-log-item">
              <div
                className="moderation-log-date"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Clock size={12} /> {formatDateTime(log.createdAt)}
                </span>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    color: MODERATION_ACTION_META[log.action].color,
                    textTransform: "uppercase",
                  }}
                >
                  {MODERATION_ACTION_META[log.action].label}
                </span>
              </div>
              <div className="moderation-log-text">{log.reason}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};