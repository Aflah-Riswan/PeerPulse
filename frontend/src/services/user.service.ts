import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  ChangePasswordPayload,
  UpdateUserProfilePayload,
  UserHomeResponseData,
  UserProfileResponseData,
} from "../types/user-profile.types";
import type { ApiResponse } from "../types/user.types";
import { apiClient } from "./axios.instance";

export const userService = {
  async getHomeData(signal?: AbortSignal): Promise<UserHomeResponseData> {
    const { data } = await apiClient.get<ApiResponse<UserHomeResponseData>>(
      API_ENDPOINTS.USERS.HOME,
      { signal },
    );
    if (!data.data?.user) {
      throw new Error(data.message || "Missing home data in server response");
    }
    return data.data;
  },

  async getProfile(signal?: AbortSignal): Promise<UserProfileResponseData> {
    const { data } = await apiClient.get<ApiResponse<UserProfileResponseData>>(
      API_ENDPOINTS.USERS.PROFILE,
      { signal },
    );
    if (!data.data?.user) {
      throw new Error(data.message || "Missing profile data in server response");
    }
    return data.data;
  },
    async changePassword(payload: ChangePasswordPayload): Promise<ApiResponse> {
    const { data } = await apiClient.patch<ApiResponse>(
      API_ENDPOINTS.USERS.PASSWORD,
      payload,
    );
    return data;
  },

  async updateProfile(
    payload: UpdateUserProfilePayload,
  ): Promise<UserProfileResponseData> {
    const { data } = await apiClient.patch<ApiResponse<UserProfileResponseData>>(
      API_ENDPOINTS.USERS.PROFILE,
      payload,
    );
    if (!data.data?.user) {
      throw new Error(
        data.message || "Missing updated profile in server response",
      );
    }
    return data.data;
  },
   async uploadAvatar(file: File): Promise<UserProfileResponseData> {
    const formData = new FormData();
    formData.append("avatar", file);

    const { data } = await apiClient.post<ApiResponse<UserProfileResponseData>>(
      API_ENDPOINTS.USERS.AVATAR,
      formData,
    );
    if (!data.data?.user) {
      throw new Error(
        data.message || "Missing updated profile in server response",
      );
    }
    return data.data;
  },

  async uploadCredentials(files: File[]): Promise<UserProfileResponseData> {
    const formData = new FormData();
    for (const file of files) {
      formData.append("credentials", file);
    }

    const { data } = await apiClient.post<ApiResponse<UserProfileResponseData>>(
      API_ENDPOINTS.USERS.CREDENTIALS,
      formData,
    );
    if (!data.data?.user) {
      throw new Error(
        data.message || "Missing updated profile in server response",
      );
    }
    return data.data;
  },

  async deleteCredential(
    credentialId: string,
  ): Promise<UserProfileResponseData> {
    const { data } = await apiClient.delete<
      ApiResponse<UserProfileResponseData>
    >(API_ENDPOINTS.USERS.CREDENTIAL_BY_ID(credentialId));
    if (!data.data?.user) {
      throw new Error(
        data.message || "Missing updated profile in server response",
      );
    }
    return data.data;
  },
};