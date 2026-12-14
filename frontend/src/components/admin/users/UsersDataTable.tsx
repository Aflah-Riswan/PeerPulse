import { useState } from "react";
import {
  BadgeAlert,
  BadgeCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
  PauseCircle,
  PlayCircle,
  Star,
} from "lucide-react";
import { UserTableFilters } from "./UserTableFilters";
import { USER_STATUS_META } from "../../../constants/admin.constants";
import type { AdminUser } from "../../../types/admin.types";
import type { PaginationMeta } from "../../../types/common.types";
import type {
  ModerationAction,
  UserModerationStatus,
} from "../../../types/moderation.types";
import type { UserRole } from "../../../types/user.types";
import {
  formatCurrency,
  formatDate,
  getInitials,
} from "../../../utils/format.utils";

interface UsersDataTableProps {
  users: AdminUser[];
  pagination: PaginationMeta;
  isLoading: boolean;
  search: string;
  role: UserRole | "all";
  status: UserModerationStatus | "all";
  mentorFilter: "all" | "true" | "false";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: UserRole | "all") => void;
  onStatusChange: (value: UserModerationStatus | "all") => void;
  onMentorFilterChange: (value: "all" | "true" | "false") => void;
  onPageChange: (page: number) => void;
  onViewUser: (user: AdminUser) => void;
  onRequestModeration: (user: AdminUser, action: ModerationAction) => void;
}

export const UsersDataTable = ({
  users,
  pagination,
  isLoading,
  search,
  role,
  status,
  mentorFilter,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onMentorFilterChange,
  onPageChange,
  onViewUser,
  onRequestModeration,
}: UsersDataTableProps) => {
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  return (
    <div className="admin-table-card">
      <UserTableFilters
        search={search}
        role={role}
        status={status}
        mentorFilter={mentorFilter}
        onSearchChange={onSearchChange}
        onRoleChange={onRoleChange}
        onStatusChange={onStatusChange}
        onMentorFilterChange={onMentorFilterChange}
      />

      <div className="admin-table-container">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th style={{ width: "25%" }}>User Info</th>
              <th style={{ width: "11%" }}>Join Date</th>
              <th style={{ width: "12%" }}>Role</th>
              <th style={{ width: "14%" }}>Reputation</th>
              <th style={{ width: "10%" }}>Wallet</th>
              <th style={{ width: "18%" }}>Status</th>
              <th style={{ width: "10%", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "var(--admin-text-dim)",
                  }}
                >
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "var(--admin-text-dim)",
                  }}
                >
                  No users found matching the current filters.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const userStatus = user.moderation.status;
                const { className: statusClass, label: statusLabel } =
                  USER_STATUS_META[userStatus];

                const isMenuOpen = openMenuUserId === user.id;

                return (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell-wrap">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={user.fullName}
                            className="table-user-avatar"
                          />
                        ) : (
                          <div
                            className="table-user-avatar"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: "0.78rem",
                              background: "var(--admin-primary)",
                              color: "#ffffff",
                            }}
                          >
                            {getInitials(user.fullName)}
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div className="table-user-name">
                            {user.isVerifiedMentor ? (
                              <span
                                className="user-verif-icon is-verified"
                                title="Verified Mentor"
                              >
                                <BadgeCheck size={16} />
                              </span>
                            ) : (
                              <span
                                className="user-verif-icon is-unverified"
                                title={
                                  user.emailVerified
                                    ? "Email Verified (Not Mentor)"
                                    : "Not Verified"
                                }
                              >
                                <BadgeAlert size={16} />
                              </span>
                            )}
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {user.fullName}
                            </span>
                          </div>
                          <div className="table-user-email">{user.email}</div>
                        </div>
                      </div>
                    </td>

                    <td
                      style={{
                        color: "var(--admin-text-muted)",
                        fontSize: "0.82rem",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatDate(user.createdAt)}
                    </td>

                    <td>
                      <span
                        className={`pill-role ${
                          user.isVerifiedMentor
                            ? "pill-role-mentor"
                            : "pill-role-student"
                        }`}
                      >
                        {user.roles === "admin"
                          ? "Admin"
                          : user.isVerifiedMentor
                            ? "Mentor"
                            : "Student"}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span
                          style={{
                            color: "#f59e0b",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.2rem",
                          }}
                        >
                          <Star size={14} fill="#f59e0b" stroke="#f59e0b" />
                          {user.averageRating.toFixed(1)}
                        </span>
                        <span
                          style={{
                            color: "var(--admin-text-dim)",
                            fontSize: "0.8rem",
                          }}
                        >
                          ({user.sessionsCompleted} Sessions)
                        </span>
                      </div>
                    </td>

                    <td>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontWeight: 700,
                          color: "var(--admin-success)",
                          fontSize: "0.9rem",
                        }}
                      >
                        {formatCurrency(user.walletBalance)}
                      </span>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.45rem",
                        }}
                      >
                        <span className={`status-dot-wrap ${statusClass}`}>
                          <span className="status-dot" />
                          <span>{statusLabel}</span>
                        </span>
                        {user.moderation.strikesCount > 0 && (
                          <span
                            style={{
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              color: "#f59e0b",
                            }}
                            title="Issued warning strikes"
                          >
                            {user.moderation.strikesCount}{" "}
                            {user.moderation.strikesCount === 1
                              ? "strike"
                              : "strikes"}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="table-actions-cell">
                        <button
                          type="button"
                          className="btn-icon-eye"
                          onClick={() => {
                            setOpenMenuUserId(null);
                            onViewUser(user);
                          }}
                          title="View Profile"
                          aria-label="View Profile"
                        >
                          <Eye size={16} strokeWidth={2.2} />
                        </button>

                        <button
                          type="button"
                          className={`btn-icon-dots ${isMenuOpen ? "active" : ""}`}
                          onClick={() =>
                            setOpenMenuUserId(isMenuOpen ? null : user.id)
                          }
                          title="Quick Actions"
                          aria-label="Quick Actions"
                        >
                          <MoreVertical size={16} strokeWidth={2.2} />
                        </button>

                        {isMenuOpen && (
                          <div className="quick-actions-menu" role="menu">
                            <button
                              type="button"
                              className="quick-action-item"
                              onClick={() => {
                                setOpenMenuUserId(null);
                                onViewUser(user);
                              }}
                            >
                              <Eye size={15} />
                              <span>View Profile</span>
                            </button>

                            {userStatus !== "banned" && (
                              <button
                                type="button"
                                className="quick-action-item"
                                onClick={() => {
                                  setOpenMenuUserId(null);
                                  onRequestModeration(
                                    user,
                                    userStatus === "suspended"
                                      ? "activated"
                                      : "suspended",
                                  );
                                }}
                              >
                                {userStatus === "suspended" ? (
                                  <>
                                    <PlayCircle size={15} />
                                    <span>Unsuspend Account</span>
                                  </>
                                ) : (
                                  <>
                                    <PauseCircle size={15} />
                                    <span>Suspend Account</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              className="quick-action-item item-danger"
                              onClick={() => {
                                setOpenMenuUserId(null);
                                onRequestModeration(
                                  user,
                                  userStatus === "banned"
                                    ? "activated"
                                    : "banned",
                                );
                              }}
                            >
                              <Ban size={15} />
                              <span>
                                {userStatus === "banned"
                                  ? "Lift Ban"
                                  : "Ban User"}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="table-pagination-footer">
        <span style={{ fontSize: "0.8rem", color: "var(--admin-text-dim)" }}>
          Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{" "}
          <strong>{pagination.total.toLocaleString()}</strong> users
        </span>

        <div className="pagination-controls">
          <button
            type="button"
            className="btn-page-nav"
            disabled={!pagination.hasPrevPage || isLoading}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <button type="button" className="btn-page-nav active" disabled>
            {pagination.page} / {pagination.totalPages}
          </button>
          <button
            type="button"
            className="btn-page-nav"
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};