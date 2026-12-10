import { IUserDocument } from "../models/user.models.js";
import { UserModerationStatus, UserRole } from "./user.types.js";

export type AdminUserSortField =
  "createdAt" | "fullName" | "reputationScore" | "sessionsCompleted" | "averageRating";

export type SortOrder = "asc" | "desc";

export interface AdminUserQueryParams {
  page: number;
  limit: number;
  search?: string;
  role?: UserRole;
  status?: UserModerationStatus;
  isVerifiedMentor?: boolean;
  sortBy?: AdminUserSortField;
  sortOrder?: SortOrder;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
export interface PaginatedAdminUsers {
  users: IUserDocument[];
  pagination: PaginationMeta;
}

export interface AdminUserModerationUpdateInput {
  status?: UserModerationStatus;
  strikesCount?: number;
  suspendedUntil?: Date | null;
  adminNote?: string | null;
}
export interface AdminUpdateUserInput {
  fullName?: string;
  roles?: UserRole;
  isVerifiedMentor?: boolean;
  isProUnlocked?: boolean;
  moderation?: AdminUserModerationUpdateInput;
}
