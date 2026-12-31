import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../constants/skill-exchange.constants";
import { skillListingService } from "../services/skill-listing.service";
import type { PaginationMeta } from "../types/common.types";
import type {
  GetSkillListingsParams,
  SkillListingItem,
  SkillListingTabCounts,
} from "../types/skill-listing.types";
import { getErrorMessage } from "../utils/error.utils";

export const useSkillListings = (params: GetSkillListingsParams) => {
  const [listings, setListings] = useState<SkillListingItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [counts, setCounts] = useState<SkillListingTabCounts>({
    learnCount: 0,
    teachCount: 0,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const { type, category, level, pricingType, search, page, limit, sortBy } = params;

  const runFetch = useCallback(
    async (controller: AbortController) => {
      if (controller.signal.aborted) return;
      setIsLoading(true);
      setError(null);

      try {
        const response = await skillListingService.getListings(
          { type, category, level, pricingType, search, page, limit, sortBy },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setListings(response.data ?? []);
        setPagination(response.pagination ?? null);
        setCounts(response.counts ?? { learnCount: 0, teachCount: 0 });
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        setError(getErrorMessage(err, "Failed to load skill exchange listings."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [type, category, level, pricingType, search, page, limit, sortBy],
  );

  const refetch = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    await runFetch(controller);
  }, [runFetch]);

  useEffect(() => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    void Promise.resolve().then(() => runFetch(controller));

    return () => {
      controller.abort();
    };
  }, [runFetch]);

  useEffect(() => {
    const handleCreated = () => {
      void refetch();
    };
    window.addEventListener(SKILL_EXCHANGE_CREATED_EVENT, handleCreated);
    return () => {
      window.removeEventListener(SKILL_EXCHANGE_CREATED_EVENT, handleCreated);
    };
  }, [refetch]);

  return {
    listings,
    pagination,
    counts,
    isLoading,
    error,
    refetch,
  };
};
