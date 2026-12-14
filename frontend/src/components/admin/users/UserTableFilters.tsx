import { Search } from "lucide-react";
import type { UserModerationStatus } from "../../../types/moderation.types";
import type { UserRole } from "../../../types/user.types";

interface UserTableFiltersProps {
  search: string;
  role: UserRole | "all";
  status: UserModerationStatus | "all";
  mentorFilter: "all" | "true" | "false";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: UserRole | "all") => void;
  onStatusChange: (value: UserModerationStatus | "all") => void;
  onMentorFilterChange: (value: "all" | "true" | "false") => void;
}

export const UserTableFilters = ({
  search,
  role,
  status,
  mentorFilter,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onMentorFilterChange,
}: UserTableFiltersProps) => {
  return (
    <div className="table-filters-header">
      <div className="filters-top-bar">
        <div className="table-search-input-wrap">
          <Search
            size={16}
            strokeWidth={2.2}
            style={{
              position: "absolute",
              left: "0.85rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--admin-text-dim)",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            className="table-search-input"
            placeholder="Search by name or email..."
            autoComplete="off"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="filters-dropdown-group">
          <select
            className="admin-filter-select"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as UserRole | "all")}
            title="Filter by Account Role"
          >
            <option value="all">Account: All</option>
            <option value="user">Users Only</option>
            <option value="admin">Admins Only</option>
          </select>

          <select
            className="admin-filter-select"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as UserModerationStatus | "all")
            }
            title="Filter by Account Status"
          >
            <option value="all">Status: All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>

          <select
            className="admin-filter-select"
            value={mentorFilter}
            onChange={(e) =>
              onMentorFilterChange(e.target.value as "all" | "true" | "false")
            }
            title="Filter by Mentor Verification"
          >
            <option value="all">Mentor: All</option>
            <option value="true">Verified Mentors</option>
            <option value="false">Students / Unverified</option>
          </select>
        </div>
      </div>
    </div>
  );
};