import { useState } from "react";
import { AdminLayout } from "../../components/layouts/AdminLayout";
import { DashboardMetricsRow } from "../../components/admin/dashboard/DashboardMetricsRow";
import { RevenueSessionChart } from "../../components/admin/dashboard/RevenueSessionChart";
import { TopEarnersCard } from "../../components/admin/dashboard/TopEarnersCard";
import { PriorityActionCenter } from "../../components/admin/dashboard/PriorityActionCenter";
import { DisputeDetailModal } from "../../components/admin/dashboard/DisputeDetailModal";
import { VerificationDetailModal } from "../../components/admin/dashboard/VerificationDetailModal";
import { PayoutDetailModal } from "../../components/admin/dashboard/PayoutDetailModal";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import type {
  DisputeCaseItem,
  PayoutAlertItem,
  PendingVerificationItem,
} from "../../types/dashboard.types";

export const AdminDashboardPage = () => {
  const { data, isLoading, error, refetch } = useAdminDashboard();
  const [selectedDispute, setSelectedDispute] =
    useState<DisputeCaseItem | null>(null);
  const [selectedVerification, setSelectedVerification] =
    useState<PendingVerificationItem | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutAlertItem | null>(
    null,
  );

  return (
    <AdminLayout activeNav="dashboard">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Executive Command Dashboard</h1>
          <p className="admin-page-desc">
            Real-time overview of platform health, user volume, transactional
            revenue, and priority triage queue.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              fontSize: "0.78rem",
              color: "var(--admin-text-dim)",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {isLoading ? "Syncing..." : "Live Data"}
          </span>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginBottom: "1rem",
            fontSize: "0.85rem",
            color: "#ef4444",
            background: "var(--admin-danger-light)",
            borderRadius: "var(--admin-radius)",
            padding: "0.75rem 1rem",
          }}
        >
          {error}
        </div>
      )}

      <DashboardMetricsRow metrics={data?.metrics ?? null} isLoading={isLoading} />

      <section className="middle-grid-row">
        <RevenueSessionChart />
        <TopEarnersCard earners={[]} />
      </section>

      <PriorityActionCenter
        disputes={[]}
        verifications={data?.pendingVerifications ?? []}
        payouts={[]}
        onSelectDispute={setSelectedDispute}
        onSelectVerification={setSelectedVerification}
        onSelectPayout={setSelectedPayout}
      />

      <DisputeDetailModal
        dispute={selectedDispute}
        onClose={() => setSelectedDispute(null)}
      />
      <VerificationDetailModal
        key={selectedVerification?.userId ?? "none"}
        verification={selectedVerification}
        onClose={() => setSelectedVerification(null)}
        onReviewed={(_updatedUser, reviewedCredentialId) => {
          refetch();
          setSelectedVerification((prev) => {
            if (!prev) return null;
            const remaining = prev.documents.filter(
              (doc) => doc.id !== reviewedCredentialId,
            );
            return remaining.length === 0
              ? null
              : { ...prev, documents: remaining };
          });
        }}
      />
      <PayoutDetailModal
        payout={selectedPayout}
        onClose={() => setSelectedPayout(null)}
      />
    </AdminLayout>
  );
};