import {
  AlertTriangle,
  BadgeAlert,
  BadgeCheck,
  Ban,
  CheckCircle,
  Globe,
  PauseCircle,
} from "lucide-react";
import { USER_STATUS_META } from "../../../../constants/admin.constants";
import type { AdminUserDetails } from "../../../../types/admin.types";
import type { ModerationAction } from "../../../../types/moderation.types";
import {
  formatDate,
  formatDateTime,
  getInitials,
} from "../../../../utils/format.utils";

interface UserDetailsHeaderProps {
  details: AdminUserDetails;
  onRequestModeration: (user: AdminUserDetails, action: ModerationAction) => void;
}

const pillStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.3rem",
  padding: "0.22rem 0.65rem",
  borderRadius: 999,
  fontSize: "0.74rem",
  fontWeight: 700,
  lineHeight: 1.2,
  whiteSpace: "nowrap" as const,
};

export const UserDetailsHeader = ({
  details,
  onRequestModeration,
}: UserDetailsHeaderProps) => {
  const userStatus = details.moderation.status;
  const { className: statusClass, label: statusLabel } =
    USER_STATUS_META[userStatus];
  const roleLabel =
    details.roles === "admin"
      ? "Admin"
      : details.isVerifiedMentor
        ? "Mentor"
        : "Student";

  const hasExtraInfo =
    Boolean(details.tagline) ||
    Boolean(details.bio) ||
    details.highlightedSkills.length > 0 ||
    (userStatus === "suspended" && Boolean(details.moderation.suspendedUntil));

  return (
    <div
      className="dashboard-card"
      style={{
        marginBottom: "1.25rem",
        padding: "1.35rem 1.5rem",
        gap: "1rem",
      }}
    >
      {/* Top Row: Identity on left, horizontal moderation buttons on right */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            minWidth: 0,
            flex: "1 1 320px",
          }}
        >
          {details.avatarUrl ? (
            <img
              src={details.avatarUrl}
              alt={details.fullName}
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                objectFit: "cover",
                flexShrink: 0,
                border: "2px solid var(--admin-border)",
              }}
            />
          ) : (
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "1.25rem",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "#ffffff",
                flexShrink: 0,
              }}
            >
              {getInitials(details.fullName)}
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.55rem",
                flexWrap: "wrap",
              }}
            >
              <h1
                className="admin-page-title"
                style={{
                  margin: 0,
                  fontSize: "1.35rem",
                  lineHeight: 1.2,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                }}
              >
                {details.isVerifiedMentor ? (
                  <span
                    className="user-verif-icon is-verified"
                    title="Verified Mentor"
                  >
                    <BadgeCheck size={20} />
                  </span>
                ) : (
                  <span
                    className="user-verif-icon is-unverified"
                    title="Not Verified Mentor"
                  >
                    <BadgeAlert size={20} />
                  </span>
                )}
                <span>{details.fullName}</span>
              </h1>
              <span className={`status-dot-wrap ${statusClass}`}>
                <span className="status-dot" />
                <span>{statusLabel}</span>
              </span>
            </div>

            <div
              style={{
                fontSize: "0.84rem",
                color: "var(--admin-text-muted)",
                marginTop: "0.25rem",
              }}
            >
              {details.email} • Joined {formatDate(details.createdAt)} •{" "}
              {details.authProvider.toUpperCase()}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                flexWrap: "wrap",
                marginTop: "0.55rem",
              }}
            >
              <span
                className={`pill-role ${
                  details.isVerifiedMentor
                    ? "pill-role-mentor"
                    : "pill-role-student"
                }`}
                style={{ display: "inline-flex", alignItems: "center" }}
              >
                {roleLabel}
              </span>

              <span
                style={{
                  ...pillStyle,
                  background: "var(--admin-blue-light)",
                  color: "#4f46e5",
                  border: "1px solid rgba(99, 102, 241, 0.25)",
                }}
              >
                <Globe size={12} />
                <span>{details.preferredLanguage.toUpperCase()}</span>
              </span>

              {details.emailVerified && (
                <span
                  style={{
                    ...pillStyle,
                    background: "var(--admin-success-light)",
                    color: "#059669",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                  }}
                >
                  <CheckCircle size={12} />
                  <span>Email Verified</span>
                </span>
              )}

              {details.moderation.strikesCount > 0 && (
                <span
                  style={{
                    ...pillStyle,
                    background: "var(--admin-warning-light)",
                    color: "#d97706",
                    border: "1px solid rgba(245, 158, 11, 0.35)",
                  }}
                >
                  <AlertTriangle size={12} />
                  <span>
                    {details.moderation.strikesCount} Warning{" "}
                    {details.moderation.strikesCount === 1
                      ? "Strike"
                      : "Strikes"}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Horizontal Action Buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "0.55rem",
            flexWrap: "wrap",
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            className="btn-admin-secondary"
            style={{
              whiteSpace: "nowrap",
              padding: "0.52rem 0.9rem",
              fontSize: "0.82rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
            onClick={() => onRequestModeration(details, "warning")}
          >
            <AlertTriangle size={15} />
            <span>Issue Strike</span>
          </button>

          {userStatus !== "banned" && (
            <button
              type="button"
              className="btn-slideout-suspend"
              style={{
                flex: "0 0 auto",
                whiteSpace: "nowrap",
                padding: "0.52rem 0.95rem",
                color: "#d97706",
              }}
              onClick={() =>
                onRequestModeration(
                  details,
                  userStatus === "suspended" ? "activated" : "suspended",
                )
              }
            >
              <PauseCircle size={15} />
              <span>
                {userStatus === "suspended"
                  ? "Unsuspend Account"
                  : "Suspend Account"}
              </span>
            </button>
          )}

          <button
            type="button"
            className="btn-slideout-ban"
            style={{
              flex: "0 0 auto",
              whiteSpace: "nowrap",
              padding: "0.52rem 0.95rem",
              color: "#dc2626",
            }}
            onClick={() =>
              onRequestModeration(
                details,
                userStatus === "banned" ? "activated" : "banned",
              )
            }
          >
            <Ban size={15} />
            <span>
              {userStatus === "banned" ? "Lift Platform Ban" : "Ban User"}
            </span>
          </button>
        </div>
      </div>

      {/* Optional Bio / Skills / Suspension Banner */}
      {hasExtraInfo && (
        <div
          style={{
            borderTop: "1px solid var(--admin-border-subtle)",
            paddingTop: "0.9rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.6rem",
          }}
        >
          {(details.tagline || details.bio) && (
            <div
              style={{
                fontSize: "0.83rem",
                color: "var(--admin-text-muted)",
                maxWidth: 720,
              }}
            >
              {details.tagline && (
                <div
                  style={{
                    fontWeight: 600,
                    color: "var(--admin-text-main)",
                  }}
                >
                  {details.tagline}
                </div>
              )}
              {details.bio && (
                <div style={{ marginTop: "0.15rem" }}>{details.bio}</div>
              )}
            </div>
          )}

          {details.highlightedSkills.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {details.highlightedSkills.map((skill) => (
                <span key={skill} className="skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          )}

          {userStatus === "suspended" &&
            details.moderation.suspendedUntil && (
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "#d97706",
                  background: "var(--admin-warning-light)",
                  border: "1px solid rgba(245, 158, 11, 0.3)",
                  borderRadius: "var(--admin-radius)",
                  padding: "0.55rem 0.85rem",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  width: "fit-content",
                }}
              >
                <PauseCircle size={15} />
                <span>
                  Suspended until{" "}
                  {formatDateTime(details.moderation.suspendedUntil)}
                  {details.moderation.suspendCreatedAt &&
                    ` (since ${formatDateTime(details.moderation.suspendCreatedAt)})`}
                </span>
              </div>
            )}
        </div>
      )}
    </div>
  );
};