import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ADMIN_USERS_PAGE_LIMIT,
  INITIAL_PAGINATION,
} from "../constants/admin.constants";
import { adminService } from "../services/admin.service";
import type { AdminUser, AdminUserQueryParams } from "../types/admin.types";
import type { PaginationMeta } from "../types/common.types";
import type { UserModerationStatus } from "../types/moderation.types";
import type { UserRole } from "../types/user.types";
import { getErrorMessage } from "../utils/error.utils";
import { useDebounce } from "./useDebounce";

type MentorFilter = "all" | "true" | "false";

interface PaginationState {
  page: number;
  searchKey: string;
}

export const useAdminUsers = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] =
    useState<PaginationMeta>(INITIAL_PAGINATION);
  const [error, setError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [role, setRoleState] = useState<UserRole | "all">("all");
  const [status, setStatusState] = useState<UserModerationStatus | "all">(
    "all",
  );
  const [mentorFilter, setMentorFilterState] = useState<MentorFilter>("all");
  const [pageState, setPageState] = useState<PaginationState>({
    page: 1,
    searchKey: "",
  });

  const page = pageState.searchKey === debouncedSearch ? pageState.page : 1;
  const requestKey = `${page}|${debouncedSearch}|${role}|${status}|${mentorFilter}|${refreshCount}`;

   useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      const params: AdminUserQueryParams = {
        page,
        limit: ADMIN_USERS_PAGE_LIMIT,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (role !== "all") params.role = role;
      if (status !== "all") params.status = status;
      if (mentorFilter !== "all") {
        params.isVerifiedMentor = mentorFilter === "true";
      }

      try {
        const result = await adminService.getUsers(params, controller.signal);
        if (controller.signal.aborted) return;
        setUsers(result.users);
        setPagination(result.pagination);
        setError(null);
        setLoadedKey(requestKey);
      } catch (err: unknown) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err, "Failed to load users."));
        setLoadedKey(requestKey);
      }
    };

    void loadUsers();
    return () => controller.abort();
  }, [page, debouncedSearch, role, status, mentorFilter, requestKey]);

  const setRole = useCallback(
    (value: UserRole | "all") => {
      setRoleState(value);
      setPageState({ page: 1, searchKey: debouncedSearch });
    },
    [debouncedSearch],
  );

  const setStatus = useCallback(
    (value: UserModerationStatus | "all") => {
      setStatusState(value);
      setPageState({ page: 1, searchKey: debouncedSearch });
    },
    [debouncedSearch],
  );

  const setMentorFilter = useCallback(
    (value: MentorFilter) => {
      setMentorFilterState(value);
      setPageState({ page: 1, searchKey: debouncedSearch });
    },
    [debouncedSearch],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setPageState({ page: nextPage, searchKey: debouncedSearch });
    },
    [debouncedSearch],
  );

  const refetch = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  return {
    users,
    pagination,
    isLoading: loadedKey !== requestKey,
    error: loadedKey === requestKey ? error : null,
    search,
    role,
    status,
    mentorFilter,
    setSearch,
    setRole,
    setStatus,
    setMentorFilter,
    setPage,
    refetch,
  };
};