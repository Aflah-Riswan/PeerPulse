import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  AdminUpdateUserPayload,
  AdminUserDetails,
  AdminUserQueryParams,
  PaginatedAdminUsersData,
  ReviewCredentialPayload,
} from "../types/admin.types";
import type { AdminDashboardData } from "../types/dashboard.types";
import type { ApplyModerationPayload } from "../types/moderation.types";
import type { ApiResponse } from "../types/user.types";
import { apiClient } from "./axios.instance";

export const adminService = {
    async getUsers(params : AdminUserQueryParams = {} , signal?:AbortSignal) :Promise<PaginatedAdminUsersData> {
       const  { data } = await apiClient.get<ApiResponse<PaginatedAdminUsersData>>(API_ENDPOINTS.ADMIN.USERS,{params , signal})
       if(!data.data){
        throw new Error(data.message || "Missing Users data in server response")
       }
      return data.data
    },
    async getUserById(userId : string,signal?:AbortSignal ) :Promise<AdminUserDetails> {
        const  { data } = await apiClient.get<ApiResponse<{user : AdminUserDetails}>>(API_ENDPOINTS.ADMIN.USER_BY_ID(userId),{signal})
        if(!data.data){
            throw new Error(data.message ||  " Data is missing from server response ")
        }
        return data.data.user
    },
    async updateUser(userId : string , payload :AdminUpdateUserPayload) : Promise<AdminUserDetails> {
       const  { data } = await apiClient.patch<
      ApiResponse<{ user: AdminUserDetails }>>(API_ENDPOINTS.ADMIN.USER_BY_ID(userId),payload)
       if(!data.data?.user){
        throw new Error(data.message || "data is missing from the server response ")
       }
       return data.data.user
    },
    async applyModerationAction(userId : string , payload : ApplyModerationPayload) : Promise<AdminUserDetails> {
     const { data } = await apiClient.post<ApiResponse<{user : AdminUserDetails}>>(API_ENDPOINTS.ADMIN.USER_MODERATION(userId),payload)
     if(!data.data?.user){
        throw new Error(data.message || "Missing user data in server response")
     }
     return data.data.user
    },
      async getDashboard(signal?: AbortSignal): Promise<AdminDashboardData> {
    const { data } = await apiClient.get<ApiResponse<AdminDashboardData>>(
      API_ENDPOINTS.ADMIN.DASHBOARD,
      { signal },
    );
    if (!data.data) {
      throw new Error(
        data.message || "Missing dashboard data in server response",
      );
    }
    return data.data;
  },
    async reviewCredential(
      userId: string,
      credentialId: string,
      payload: ReviewCredentialPayload,
    ): Promise<AdminUserDetails> {
      const { data } = await apiClient.patch<
        ApiResponse<{ user: AdminUserDetails }>
      >(
        API_ENDPOINTS.ADMIN.USER_CREDENTIAL_REVIEW(userId, credentialId),
        payload,
      );
      if (!data.data?.user) {
        throw new Error(
          data.message || "Missing user data in server response",
        );
      }
      return data.data.user;
    },
    async deleteUser(userId: string): Promise<ApiResponse> {
    const { data } = await apiClient.delete<ApiResponse>(
      API_ENDPOINTS.ADMIN.USER_BY_ID(userId),
    );
    return data;
  },
}
