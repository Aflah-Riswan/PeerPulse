import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  CreateSkillCategoryPayload,
  SkillCategoryItem,
  UpdateSkillCategoryPayload,
} from "../types/skill-category.types";
import type { ApiResponse } from "../types/user.types";
import { apiClient } from "./axios.instance";

export const skillCategoryService = {
  async getCategories(signal?: AbortSignal): Promise<SkillCategoryItem[]> {
    const { data } = await apiClient.get<ApiResponse<SkillCategoryItem[]>>(
      API_ENDPOINTS.SESSIONS.CATEGORIES,
      { signal },
    );
    return data.data ?? [];
  },

  async createCategory(payload: CreateSkillCategoryPayload): Promise<SkillCategoryItem> {
    const { data } = await apiClient.post<ApiResponse<SkillCategoryItem>>(
      API_ENDPOINTS.SESSIONS.CATEGORIES,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing created category");
    }
    return data.data;
  },

  async getAdminCategories(signal?: AbortSignal): Promise<SkillCategoryItem[]> {
    const { data } = await apiClient.get<ApiResponse<SkillCategoryItem[]>>(
      API_ENDPOINTS.ADMIN.SESSION_CATEGORIES,
      { signal },
    );
    return data.data ?? [];
  },

  async createAdminCategory(payload: CreateSkillCategoryPayload): Promise<SkillCategoryItem> {
    const { data } = await apiClient.post<ApiResponse<SkillCategoryItem>>(
      API_ENDPOINTS.ADMIN.SESSION_CATEGORIES,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing created category");
    }
    return data.data;
  },

  async updateAdminCategory(
    categoryId: string,
    payload: UpdateSkillCategoryPayload,
  ): Promise<SkillCategoryItem> {
    const { data } = await apiClient.patch<ApiResponse<SkillCategoryItem>>(
      API_ENDPOINTS.ADMIN.SESSION_CATEGORY_BY_ID(categoryId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Missing updated category");
    }
    return data.data;
  },

  async deleteAdminCategory(categoryId: string): Promise<{ id: string }> {
    const { data } = await apiClient.delete<ApiResponse<{ id: string }>>(
      API_ENDPOINTS.ADMIN.SESSION_CATEGORY_BY_ID(categoryId),
    );
    return data.data ?? { id: categoryId };
  },
};
