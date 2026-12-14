import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { adminService } from "../services/admin.service";
import type { AdminUserDetails } from "../types/admin.types";
import { getErrorMessage } from "../utils/error.utils";

export const useAdminUserDetails = (userId: string | null) => {
  const [details, setDetails] = useState<AdminUserDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const requestKey = userId ? `${userId}|${refreshCount}` : null;

  useEffect(() => {
    if (!userId || !requestKey) return;
    const controller = new AbortController();

    const loadDetails = async () => {
      try {
        const data = await adminService.getUserById(userId, controller.signal);
        if (controller.signal.aborted) return;
        setDetails(data);
        setError(null);
        setLoadedKey(requestKey);
      } catch (err: unknown) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err, "Failed to load user details."));
        setLoadedKey(requestKey);
      }
    };

    void loadDetails();
    return () => controller.abort();
  }, [userId, requestKey]);

  const clearDetails = useCallback(() => {
    setDetails(null);
    setError(null);
    setLoadedKey(null);
  }, []);

  const refetch = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  const currentDetails =
    userId && details?.id === userId ? details : null;

  return {
    details: currentDetails,
    setDetails,
    isLoading: Boolean(requestKey) && loadedKey !== requestKey,
    error: requestKey && loadedKey === requestKey ? error : null,
    clearDetails,
    refetch,
  };
};