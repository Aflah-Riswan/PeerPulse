import type { PaginationMeta } from "../types/common.types";
import type {
  ModerationAction,
  UserModerationStatus,
} from "../types/moderation.types";

export const INITIAL_PAGINATION: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export const ADMIN_USERS_PAGE_LIMIT = 10;

export const USER_STATUS_META: Record<
  UserModerationStatus,
  { label: string; className: string }
> = {
  active: { label: "Active", className: "status-active" },
  suspended: { label: "Suspended", className: "status-suspended" },
  banned: { label: "Banned", className: "status-banned" },
};

export const MODERATION_ACTION_META: Record<
  ModerationAction,
  {
    label: string;
    modalTitle: string;
    confirmLabel: string;
    btnClass: string;
    color: string;
  }
> = {
  warning: {
    label: "Warning Strike",
    modalTitle: "Issue Warning Strike",
    confirmLabel: "Issue Strike",
    btnClass: "btn-admin-primary",
    color: "#f59e0b",
  },
  suspended: {
    label: "Suspended",
    modalTitle: "Suspend Account",
    confirmLabel: "Suspend User",
    btnClass: "btn-admin-reject",
    color: "#f97316",
  },
  activated: {
    label: "Activated",
    modalTitle: "Activate Account",
    confirmLabel: "Activate User",
    btnClass: "btn-admin-approve",
    color: "#10b981",
  },
  banned: {
    label: "Banned",
    modalTitle: "Ban User",
    confirmLabel: "Ban User",
    btnClass: "btn-admin-reject",
    color: "#ef4444",
  },
};