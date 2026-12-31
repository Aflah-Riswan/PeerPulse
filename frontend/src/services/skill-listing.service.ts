import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  CreateSkillListingPayload,
  GetSkillListingsParams,
  SkillListingItem,
  SkillListingsApiResponse,
} from "../types/skill-listing.types";
import type { ApiResponse } from "../types/user.types";
import { apiClient } from "./axios.instance";

export const skillListingService = {
  async getListings(
    params: GetSkillListingsParams,
    signal?: AbortSignal,
  ): Promise<SkillListingsApiResponse> {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== undefined && value !== "" && value !== "all",
      ),
    );

    const { data } = await apiClient.get<SkillListingsApiResponse>(API_ENDPOINTS.SESSIONS.LISTINGS, {
      params: cleanParams,
      signal,
    });
    return data;
  },

  async getListingById(listingId: string, signal?: AbortSignal): Promise<SkillListingItem> {
    const { data } = await apiClient.get<ApiResponse<SkillListingItem>>(
      API_ENDPOINTS.SESSIONS.LISTING_BY_ID(listingId),
      { signal },
    );
    if (!data.data) {
      throw new Error(data.message || "Missing skill listing details");
    }
    return data.data;
  },

  async createLearningRequest(payload: CreateSkillListingPayload): Promise<SkillListingItem> {
    const { data } = await apiClient.post<ApiResponse<SkillListingItem>>(
      API_ENDPOINTS.SESSIONS.CREATE_LEARNING_REQUEST,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing created learning request");
    }
    return data.data;
  },

  async createTeachingRequest(payload: CreateSkillListingPayload): Promise<SkillListingItem> {
    const { data } = await apiClient.post<ApiResponse<SkillListingItem>>(
      API_ENDPOINTS.SESSIONS.CREATE_TEACHING_REQUEST,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing created teaching offer");
    }
    return data.data;
  },
};
