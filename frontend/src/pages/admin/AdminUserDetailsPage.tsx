import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileCheck2,
  Layers,
  PieChart,
  ShieldCheck,
} from "lucide-react";
import { AdminLayout } from "../../components/layouts/AdminLayout";
import { ModerationActionModal } from "../../components/admin/users/ModerationActionModal";
import { UserDetailsHeader } from "../../components/admin/users/details/UserDetailsHeader";
import { UserStatsTab } from "../../components/admin/users/details/UserStatsTab";
import { UserCredentialsTab } from "../../components/admin/users/details/UserCredentialsTab";
import { UserActiveContentTab } from "../../components/admin/users/details/UserActiveContentTab";
import { UserModerationTab } from "../../components/admin/users/details/UserModerationTab";
import { ROUTES } from "../../constants/routes.constants";
import { useAdminUserDetails } from "../../hooks/useAdminUserDetails";
import { useUserModeration } from "../../hooks/useUserModeration";
import type { AdminUserDetails } from "../../types/admin.types";

type DetailsTab = "stats" | "credentials" | "content" | "moderation";

export const AdminUserDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<DetailsTab>("stats");

  const { details, setDetails, isLoading, error } = useAdminUserDetails(
    id ?? null,
  );

  const handleModerationSuccess = useCallback(
    (updatedUser: AdminUserDetails) => {
      setDetails(updatedUser);
    },
    [setDetails],
  );

  const {
    target: moderationTarget,
    isSubmitting: isSubmittingModeration,
    error: moderationError,
    requestModeration,
    closeModal: closeModerationModal,
    confirmModeration,
  } = useUserModeration(handleModerationSuccess);

  const pendingCount = (details?.credentials ?? []).filter(
    (cred) => cred.status === "pending",
  ).length;

  return (
    <AdminLayout activeNav="users">
      <div style={{ marginBottom: "1rem" }}>
        <Link
          to={ROUTES.ADMIN_USER}
          className="btn-admin-secondary"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            textDecoration: "none",
            fontSize: "0.82rem",
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Users</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="dashboard-card" style={{ padding: "3rem 1.5rem", textAlign: "center", color: "var(--admin-text-dim)" }}>
          Loading user profile...
        </div>
      ) : error || !details ? (
        <div className="dashboard-card" style={{ padding: "2.5rem 1.5rem", textAlign: "center", color: "#ef4444" }}>
          {error || "User not found."}
        </div>
      ) : (
        <>
          <UserDetailsHeader
            details={details}
            onRequestModeration={requestModeration}
          />

          <div className="dashboard-card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="slideout-tabs">
              <button
                type="button"
                className={`slideout-tab-btn ${activeTab === "stats" ? "active" : ""}`}
                onClick={() => setActiveTab("stats")}
              >
                <PieChart size={15} />
                <span>Platform Stats</span>
              </button>
              <button
                type="button"
                className={`slideout-tab-btn ${activeTab === "credentials" ? "active" : ""}`}
                onClick={() => setActiveTab("credentials")}
              >
                <FileCheck2 size={15} />
                <span>Credentials</span>
                <span className="tab-count-badge">{details.credentials.length}</span>
                {pendingCount > 0 && (
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      padding: "0.08rem 0.4rem",
                      borderRadius: 999,
                      color: "#fbbf24",
                      background: "rgba(245, 158, 11, 0.16)",
                    }}
                  >
                    {pendingCount} pending
                  </span>
                )}
              </button>
              <button
                type="button"
                className={`slideout-tab-btn ${activeTab === "content" ? "active" : ""}`}
                onClick={() => setActiveTab("content")}
              >
                <Layers size={15} />
                <span>Active Content</span>
                <span className="tab-count-badge">{details.activeContent.length}</span>
              </button>
              <button
                type="button"
                className={`slideout-tab-btn ${activeTab === "moderation" ? "active" : ""}`}
                onClick={() => setActiveTab("moderation")}
              >
                <ShieldCheck size={15} />
                <span>Moderation History</span>
                <span className="tab-count-badge">{details.moderationHistory.length}</span>
              </button>
            </div>

            <div style={{ padding: "1.25rem" }}>
              {activeTab === "stats" && <UserStatsTab details={details} />}
              {activeTab === "credentials" && (
                <UserCredentialsTab
                  userId={details.id}
                  credentials={details.credentials}
                  onReviewed={setDetails}
                />
              )}
              {activeTab === "content" && (
                <UserActiveContentTab items={details.activeContent} />
              )}
              {activeTab === "moderation" && (
                <UserModerationTab
                  history={details.moderationHistory}
                  onIssueStrike={() => requestModeration(details, "warning")}
                />
              )}
            </div>
          </div>
        </>
      )}

      {moderationTarget && (
        <ModerationActionModal
          key={`${moderationTarget.user.id}-${moderationTarget.action}`}
          user={moderationTarget.user}
          action={moderationTarget.action}
          isSubmitting={isSubmittingModeration}
          error={moderationError}
          onClose={closeModerationModal}
          onConfirm={confirmModeration}
        />
      )}
    </AdminLayout>
  );
};