import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { adminService } from "../services/admin.service";
import type { AdminDashboardData } from "../types/dashboard.types";
import { getErrorMessage } from "../utils/error.utils";

export const useAdminDashboard = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<number | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        const result = await adminService.getDashboard(controller.signal);
        if (controller.signal.aborted) return;
        setData(result);
        setError(null);
        setLoadedKey(refreshCount);
      } catch (err: unknown) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err, "Failed to load dashboard data."));
        setLoadedKey(refreshCount);
      }
    };

    void loadDashboard();
    return () => controller.abort();
  }, [refreshCount]);

  const refetch = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  return {
    data,
    isLoading: loadedKey !== refreshCount,
    error: loadedKey === refreshCount ? error : null,
    refetch,
  };
};