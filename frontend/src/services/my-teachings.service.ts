import { API_ENDPOINTS } from "../constants/api.constants";
import type { GetOwnListingsParams, GetSessionListParams } from "../types/my-learnings.types";
import type {
  GetAppreciationsParams,
  MyTeachingSummary,
  PaginatedAppreciationsResponse,
  PaginatedTeachingSessionsResponse,
} from "../types/my-teachings.types";
import type {
  DeleteListingResult,
  PaginatedListingsApiResponse,
  SkillListingItem,
  UpdateSkillListingPayload,
} from "../types/skill-listing.types";
import type { ApiResponse } from "../types/user.types";
import { cleanQueryParams } from "../utils/api.utils";
import { apiClient } from "./axios.instance";

export const myTeachingsService = {
  async getSummary(signal?: AbortSignal): Promise<MyTeachingSummary> {
    const { data } = await apiClient.get<ApiResponse<MyTeachingSummary>>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.SUMMARY,
      { signal },
    );
    if (!data.data) {
      throw new Error(data.message || "Missing teaching summary");
    }
    return data.data;
  },

  async getUpcomingClasses(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedTeachingSessionsResponse> {
    const { data } = await apiClient.get<PaginatedTeachingSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.UPCOMING,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getStudentRequests(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedTeachingSessionsResponse> {
    const { data } = await apiClient.get<PaginatedTeachingSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.STUDENT_REQUESTS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getSentOffers(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedTeachingSessionsResponse> {
    const { data } = await apiClient.get<PaginatedTeachingSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.SENT_OFFERS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getPastSessions(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedTeachingSessionsResponse> {
    const { data } = await apiClient.get<PaginatedTeachingSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.PAST,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getOffers(
    params: GetOwnListingsParams,
    signal?: AbortSignal,
  ): Promise<PaginatedListingsApiResponse> {
    const { data } = await apiClient.get<PaginatedListingsApiResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.OFFERS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async updateOffer(
    offerId: string,
    payload: UpdateSkillListingPayload,
  ): Promise<SkillListingItem> {
    const { data } = await apiClient.patch<ApiResponse<SkillListingItem>>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.OFFER_BY_ID(offerId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing updated teaching offer");
    }
    return data.data;
  },

  async deleteOffer(offerId: string): Promise<DeleteListingResult> {
    const { data } = await apiClient.delete<ApiResponse<DeleteListingResult>>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.OFFER_BY_ID(offerId),
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to delete teaching offer");
    }
    return data.data;
  },

  async getAppreciations(
    params: GetAppreciationsParams,
    signal?: AbortSignal,
  ): Promise<PaginatedAppreciationsResponse> {
    const { data } = await apiClient.get<PaginatedAppreciationsResponse>(
      API_ENDPOINTS.SESSIONS.MY_TEACHINGS.APPRECIATIONS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },
};
