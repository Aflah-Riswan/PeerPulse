import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  FavoriteMentorItem,
  GetOwnListingsParams,
  GetSessionListParams,
  MyLearningSummary,
  PaginatedLearningSessionsResponse,
} from "../types/my-learnings.types";
import type {
  DeleteListingResult,
  PaginatedListingsApiResponse,
  SkillListingItem,
  UpdateSkillListingPayload,
} from "../types/skill-listing.types";
import type { ApiResponse } from "../types/user.types";
import { cleanQueryParams } from "../utils/api.utils";
import { apiClient } from "./axios.instance";

export const myLearningsService = {
  async getSummary(signal?: AbortSignal): Promise<MyLearningSummary> {
    const { data } = await apiClient.get<ApiResponse<MyLearningSummary>>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.SUMMARY,
      { signal },
    );
    if (!data.data) {
      throw new Error(data.message || "Missing learning summary");
    }
    return data.data;
  },

  async getUpcomingClasses(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedLearningSessionsResponse> {
    const { data } = await apiClient.get<PaginatedLearningSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.UPCOMING,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getMentorOffers(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedLearningSessionsResponse> {
    const { data } = await apiClient.get<PaginatedLearningSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.MENTOR_OFFERS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getPastSessions(
    params: GetSessionListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedLearningSessionsResponse> {
    const { data } = await apiClient.get<PaginatedLearningSessionsResponse>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.PAST,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async getActiveRequests(
    params: GetOwnListingsParams,
    signal?: AbortSignal,
  ): Promise<PaginatedListingsApiResponse> {
    const { data } = await apiClient.get<PaginatedListingsApiResponse>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.REQUESTS,
      { params: cleanQueryParams(params), signal },
    );
    return data;
  },

  async updateRequest(
    requestId: string,
    payload: UpdateSkillListingPayload,
  ): Promise<SkillListingItem> {
    const { data } = await apiClient.patch<ApiResponse<SkillListingItem>>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.REQUEST_BY_ID(requestId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing updated learning request");
    }
    return data.data;
  },

  async deleteRequest(requestId: string): Promise<DeleteListingResult> {
    const { data } = await apiClient.delete<ApiResponse<DeleteListingResult>>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.REQUEST_BY_ID(requestId),
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to delete learning request");
    }
    return data.data;
  },

  async getFavoriteMentors(signal?: AbortSignal): Promise<FavoriteMentorItem[]> {
    const { data } = await apiClient.get<ApiResponse<FavoriteMentorItem[]>>(
      API_ENDPOINTS.SESSIONS.MY_LEARNINGS.FAVORITE_MENTORS,
      { signal },
    );
    return data.data ?? [];
  },
};
