import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../constants/skill-exchange.constants";
import { myLearningsService } from "../services/my-learnings.service";
import type { PaginationMeta } from "../types/common.types";
import type {
  FavoriteMentorItem,
  LearningSessionItem,
  MyLearningSummary,
} from "../types/my-learnings.types";
import type { SkillListingItem, SkillListingStatus } from "../types/skill-listing.types";
import { getErrorMessage } from "../utils/error.utils";

export type LearningsTab = "upcoming" | "mentor-offers" | "past";

interface UseMyLearningsOptions {
  tab: LearningsTab;
  category: string;
  sessionPage: number;
  requestPage: number;
  requestStatus: SkillListingStatus | "all";
}

export const useMyLearnings = ({
  tab,
  category,
  sessionPage,
  requestPage,
  requestStatus,
}: UseMyLearningsOptions) => {
  const [summary, setSummary] = useState<MyLearningSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [sessions, setSessions] = useState<LearningSessionItem[]>([]);
  const [sessionsPagination, setSessionsPagination] = useState<PaginationMeta | null>(null);
  const [isSessionsLoading, setIsSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [requests, setRequests] = useState<SkillListingItem[]>([]);
  const [requestsPagination, setRequestsPagination] = useState<PaginationMeta | null>(null);
  const [isRequestsLoading, setIsRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState<string | null>(null);

  const [favoriteMentors, setFavoriteMentors] = useState<FavoriteMentorItem[]>([]);
  const [isMentorsLoading, setIsMentorsLoading] = useState(true);
  const [mentorsError, setMentorsError] = useState<string | null>(null);

  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const fetchSummaryAndMentors = useCallback(async (signal: AbortSignal) => {
    setIsSummaryLoading(true);
    setSummaryError(null);
    setIsMentorsLoading(true);
    setMentorsError(null);

    const [summaryRes, mentorsRes] = await Promise.allSettled([
      myLearningsService.getSummary(signal),
      myLearningsService.getFavoriteMentors(signal),
    ]);

    if (signal.aborted) return;

    if (summaryRes.status === "fulfilled") {
      setSummary(summaryRes.value);
    } else if (!axios.isCancel(summaryRes.reason)) {
      setSummaryError(getErrorMessage(summaryRes.reason, "Failed to load learning summary."));
    }
    setIsSummaryLoading(false);

    if (mentorsRes.status === "fulfilled") {
      setFavoriteMentors(mentorsRes.value);
    } else if (!axios.isCancel(mentorsRes.reason)) {
      setMentorsError(getErrorMessage(mentorsRes.reason, "Failed to load favorite mentors."));
    }
    setIsMentorsLoading(false);
  }, []);

  const fetchSessions = useCallback(
    async (signal: AbortSignal) => {
      setIsSessionsLoading(true);
      setSessionsError(null);

      try {
        const params = { category, page: sessionPage, limit: 8 };
        const response =
          tab === "upcoming"
            ? await myLearningsService.getUpcomingClasses(params, signal)
            : tab === "mentor-offers"
              ? await myLearningsService.getMentorOffers(params, signal)
              : await myLearningsService.getPastSessions(params, signal);

        if (signal.aborted) return;
        setSessions(response.data ?? []);
        setSessionsPagination(response.pagination ?? null);
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        setSessionsError(getErrorMessage(err, "Failed to load learning sessions."));
      } finally {
        if (!signal.aborted) {
          setIsSessionsLoading(false);
        }
      }
    },
    [tab, category, sessionPage],
  );

  const fetchRequests = useCallback(
    async (signal: AbortSignal) => {
      setIsRequestsLoading(true);
      setRequestsError(null);

      try {
        const response = await myLearningsService.getActiveRequests(
          { status: requestStatus, page: requestPage, limit: 6 },
          signal,
        );
        if (signal.aborted) return;
        setRequests(response.data ?? []);
        setRequestsPagination(response.pagination ?? null);
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        setRequestsError(getErrorMessage(err, "Failed to load active learning requests."));
      } finally {
        if (!signal.aborted) {
          setIsRequestsLoading(false);
        }
      }
    },
    [requestStatus, requestPage],
  );

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchSummaryAndMentors(controller.signal));
    return () => controller.abort();
  }, [fetchSummaryAndMentors, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchSessions(controller.signal));
    return () => controller.abort();
  }, [fetchSessions, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => fetchRequests(controller.signal));
    return () => controller.abort();
  }, [fetchRequests, refreshTick]);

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

  const toggleRequestStatus = useCallback(
    async (listing: SkillListingItem): Promise<boolean> => {
      setBusyRequestId(listing.id);
      setActionError(null);
      try {
        const nextStatus = listing.status === "open" ? "closed" : "open";
        await myLearningsService.updateRequest(listing.id, { status: nextStatus });
        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        refetchAll();
        return true;
      } catch (err) {
        setActionError(getErrorMessage(err, "Failed to update learning request status."));
        return false;
      } finally {
        setBusyRequestId(null);
      }
    },
    [refetchAll],
  );

  const reactivateRequest = useCallback(
    async (listingId: string): Promise<boolean> => {
      setBusyRequestId(listingId);
      setActionError(null);
      try {
        await myLearningsService.updateRequest(listingId, { status: "open" });
        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        refetchAll();
        return true;
      } catch (err) {
        setActionError(getErrorMessage(err, "Failed to reactivate learning request."));
        return false;
      } finally {
        setBusyRequestId(null);
      }
    },
    [refetchAll],
  );

  const deleteRequest = useCallback(
    async (requestId: string): Promise<boolean> => {
      setBusyRequestId(requestId);
      setActionError(null);
      try {
        await myLearningsService.deleteRequest(requestId);
        setRequests((prev) => prev.filter((item) => item.id !== requestId));
        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        refetchAll();
        return true;
      } catch (err) {
        setActionError(getErrorMessage(err, "Failed to delete learning request."));
        return false;
      } finally {
        setBusyRequestId(null);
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
    requests,
    requestsPagination,
    isRequestsLoading,
    requestsError,
    favoriteMentors,
    isMentorsLoading,
    mentorsError,
    busyRequestId,
    actionError,
    clearActionError: () => setActionError(null),
    toggleRequestStatus,
    reactivateRequest,
    deleteRequest,
    refetchAll,
  };
};
