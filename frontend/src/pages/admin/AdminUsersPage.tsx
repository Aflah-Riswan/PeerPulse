import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Download } from "lucide-react";
import { AdminLayout } from "../../components/layouts/AdminLayout";
import { UserGrowthChartCard } from "../../components/admin/users/UserGrowthChartCard";
import { UsersDataTable } from "../../components/admin/users/UsersDataTable";
import { ModerationActionModal } from "../../components/admin/users/ModerationActionModal";
import { ROUTES } from "../../constants/routes.constants";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import { useAdminUsers } from "../../hooks/useAdminUsers";
import { useUserModeration } from "../../hooks/useUserModeration";
import type { AdminUser } from "../../types/admin.types";

export const AdminUsersPage = () => {
  const navigate = useNavigate();

  const { data: dashboardData, isLoading: isLoadingDashboard } =
    useAdminDashboard();

  const {
    users,
    pagination,
    isLoading: isLoadingUsers,
    error: listError,
    search,
    role,
    status,
    mentorFilter,
    setSearch,
    setRole,
    setStatus,
    setMentorFilter,
    setPage,
    refetch: refetchUsers,
  } = useAdminUsers();

  const handleModerationSuccess = useCallback(() => {
    refetchUsers();
  }, [refetchUsers]);

  const {
    target: moderationTarget,
    isSubmitting: isSubmittingModeration,
    error: moderationError,
    requestModeration,
    closeModal: closeModerationModal,
    confirmModeration,
  } = useUserModeration(handleModerationSuccess);

  const handleViewUser = (user: AdminUser) => {
    navigate(`${ROUTES.ADMIN_USER}/${user.id}`);
  };

  return (
    <AdminLayout activeNav="users">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">User Management</h1>
          <p className="admin-page-desc">
            Directory of all {pagination.total.toLocaleString("en-IN")} platform
            members. Inspect reputation scores, audit wallets, and moderate
            accounts.
          </p>
        </div>

        <button type="button" className="btn-export-csv">
          <Download size={16} strokeWidth={2.2} />
          <span>Export CSV</span>
        </button>
      </div>

      {listError && (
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
          {listError}
        </div>
      )}

      <UserGrowthChartCard
        userGrowth={dashboardData?.userGrowth ?? null}
        totalUsers={dashboardData?.metrics.totalUsers ?? pagination.total}
        isLoading={isLoadingDashboard}
      />

      <UsersDataTable
        users={users}
        pagination={pagination}
        isLoading={isLoadingUsers}
        search={search}
        role={role}
        status={status}
        mentorFilter={mentorFilter}
        onSearchChange={setSearch}
        onRoleChange={setRole}
        onStatusChange={setStatus}
        onMentorFilterChange={setMentorFilter}
        onPageChange={setPage}
        onViewUser={handleViewUser}
        onRequestModeration={requestModeration}
      />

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