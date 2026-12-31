import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { skillListingService } from "../services/skill-listing.service";
import type { SkillListingItem } from "../types/skill-listing.types";
import { getErrorMessage } from "../utils/error.utils";

export const useSkillListingDetails = (listingId: string | null) => {
  const [listing, setListing] = useState<SkillListingItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(listingId));
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runFetch = useCallback(
    async (controller: AbortController) => {
      if (!listingId || controller.signal.aborted) return;

      setIsLoading(true);
      setError(null);

      try {
        const details = await skillListingService.getListingById(listingId, controller.signal);
        if (controller.signal.aborted) return;
        setListing(details);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        setError(getErrorMessage(err, "Failed to load listing details."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [listingId],
  );

  const refetch = useCallback(async () => {
    if (!listingId) return;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    await runFetch(controller);
  }, [listingId, runFetch]);

  useEffect(() => {
    if (!listingId) return;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    void Promise.resolve().then(() => runFetch(controller));

    return () => {
      controller.abort();
    };
  }, [listingId, runFetch]);

  return { listing, isLoading, error, refetch };
};
