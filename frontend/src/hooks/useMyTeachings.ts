import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../constants/skill-exchange.constants";
import { myTeachingsService } from "../services/my-teachings.service";
import type { PaginationMeta } from "../types/common.types";
import type {
  MyTeachingSummary,
  TeachingAppreciationItem,
  TeachingSessionItem,
} from "../types/my-teachings.types";
import type { SkillListingItem, SkillListingStatus } from "../types/skill-listing.types";
import { getErrorMessage } from "../utils/error.utils";

export type TeachingsTab = "upcoming" | "requests" | "sent-offers" | "past";

interface UseMyTeachingsOptions {
  tab: TeachingsTab;
  category: string;
  sessionPage: number;
  offerPage: number;
  offerStatus: SkillListingStatus | "all";
  appreciationsPage: number;
}

export const useMyTeachings = ({
  tab,
  category,
  sessionPage,
  offerPage,
  offerStatus,
  appreciationsPage,
}: UseMyTeachingsOptions) => {
  const [summary, setSummary] = useState<MyTeachingSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [sessions, setSessions] = useState<TeachingSessionItem[]>([]);
  const [sessionsPagination, setSessionsPagination] = useState<PaginationMeta | null>(null);
  const [isSessionsLoading, setIsSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [offers, setOffers] = useState<SkillListingItem[]>([]);
  const [offersPagination, setOffersPagination] = useState<PaginationMeta | null>(null);
  const [isOffersLoading, setIsOffersLoading] = useState(true);
  const [offersError, setOffersError] = useState<string | null>(null);

  const [appreciations, setAppreciations] = useState<TeachingAppreciationItem[]>([]);
  const [appreciationsPagination, setAppreciationsPagination] = useState<PaginationMeta | null>(
    null,
  );
  const [isAppreciationsLoading, setIsAppreciationsLoading] = useState(true);
  const [appreciationsError, setAppreciationsError] = useState<string | null>(null);

  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const fetchSummary = useCallback(async (signal: AbortSignal) => {
    setIsSummaryLoading(true);
    setSummaryError(null);
    try {
      const data = await myTeachingsService.getSummary(signal);
      if (signal.aborted) return;
      setSummary(data);
    } catch (err) {
      if (axios.isCancel(err) || signal.aborted) return;
      setSummaryError(getErrorMessage(err, "Failed to load teaching summary."));
    } finally {
      if (!signal.aborted) {
        setIsSummaryLoading(false);
      }
    }
  }, []);

  const fetchSessions = useCallback(
    async (signal: AbortSignal) => {
      setIsSessionsLoading(true);
      setSessionsError(null);

      try {
        const params = { category, page: sessionPage, limit: 8 };
        const response =
          tab === "upcoming"
            ? await myTeachingsService.getUpcomingClasses(params, signal)
            : tab === "requests"
              ? await myTeachingsService.getStudentRequests(params, signal)
              : tab === "sent-offers"
                ? await myTeachingsService.getSentOffers(params, signal)
                : await myTeachingsService.getPastSessions(params, signal);

        if (signal.aborted) return;
        setSessions(response.data ?? []);
        setSessionsPagination(response.pagination ?? null);
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        setSessionsError(getErrorMessage(err, "Failed to load teaching sessions."));
      } finally {
        if (!signal.aborted) {
          setIsSessionsLoading(false);
        }
      }
    },
    [tab, category, sessionPage],
  );

  const fetchOffers = useCallback(
    async (signal: AbortSignal) => {
      setIsOffersLoading(true);
      setOffersError(null);

      try {
        const response = await myTeachingsService.getOffers(
          { status: offerStatus, page: offerPage, limit: 6 },
          signal,
        );
        if (signal.aborted) return;
        setOffers(response.data ?? []);
        setOffersPagination(response.pagination ?? null);
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        setOffersError(getErrorMessage(err, "Failed to load teaching offers."));
      } finally {
        if (!signal.aborted) {
          setIsOffersLoading(false);
        }
      }
    },
    [offerStatus, offerPage],
  );

  const fetchAppreciations = useCallback(
    async (signal: AbortSignal) => {
      setIsAppreciationsLoading(true);
      setAppreciationsError(null);

      try {
        const response = await myTeachingsService.getAppreciations(
          { page: appreciationsPage, limit: 5 },
          signal,
        );
        if (signal.aborted) return;
        setAppreciations(response.data ?? []);
        setAppreciationsPagination(response.pagination ?? null);
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        setAppreciationsError(getErrorMessage(err, "Failed to load student appreciations."));
      } finally {
        if (!signal.aborted) {
          setIsAppreciationsLoading(false);
        }
      }
    },
    [appreciationsPage],
  );

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchSummary(controller.signal));
    return () => controller.abort();
  }, [fetchSummary, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchSessions(controller.signal));
    return () => controller.abort();
  }, [fetchSessions, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchOffers(controller.signal));
    return () => controller.abort();
  }, [fetchOffers, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchAppreciations(controller.signal));
    return () => controller.abort();
  }, [fetchAppreciations, refreshTick]);

  useEffect(() => {
    const handleExchangeUpdate = () => setRefreshTick((prev) => prev + 1);
    window.addEventListener(SKILL_EXCHANGE_CREATED_EVENT, handleExchangeUpdate);
    return () => {
      window.removeEventListener(SKILL_EXCHANGE_CREATED_EVENT, handleExchangeUpdate);
    };
  }, []);

  const refetchAll = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  const toggleOfferStatus = useCallback(
    async (listing: SkillListingItem): Promise<boolean> => {
      setBusyOfferId(listing.id);
      setActionError(null);
      try {
        const nextStatus = listing.status === "open" ? "closed" : "open";
        await myTeachingsService.updateOffer(listing.id, { status: nextStatus });
        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        refetchAll();
        return true;
      } catch (err) {
        setActionError(getErrorMessage(err, "Failed to update teaching offer status."));
        return false;
      } finally {
        setBusyOfferId(null);
      }
    },
    [refetchAll],
  );

  const deleteOffer = useCallback(
    async (offerId: string): Promise<boolean> => {
      setBusyOfferId(offerId);
      setActionError(null);
      try {
        await myTeachingsService.deleteOffer(offerId);
        setOffers((prev) => prev.filter((item) => item.id !== offerId));
        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        refetchAll();
        return true;
      } catch (err) {
        setActionError(getErrorMessage(err, "Failed to delete teaching offer."));
        return false;
      } finally {
        setBusyOfferId(null);
      }
    },
    [refetchAll],
  );

  return {
    summary,
    isSummaryLoading,
    summaryError,
    sessions,
    sessionsPagination,
    isSessionsLoading,
    sessionsError,
    offers,
    offersPagination,
    isOffersLoading,
    offersError,
    appreciations,
    appreciationsPagination,
    isAppreciationsLoading,
    appreciationsError,
    busyOfferId,
    actionError,
    clearActionError: () => setActionError(null),
    toggleOfferStatus,
    deleteOffer,
    refetchAll,
  };
};
