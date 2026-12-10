import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, API_ENDPOINTS } from "../constants/api.constants";
import axios from "axios";
import { tokenUtil } from "../utils/token.util";
import { ROUTES } from "../constants/routes.constants";
import type { ApiResponse, RefreshResponseData } from "../types/user.types";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}
const PUBLIC_AUTH_PATHS: string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.REQUEST_OTP,
  API_ENDPOINTS.AUTH.RESEND_OTP,
  API_ENDPOINTS.AUTH.VERIFY_OTP,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.VERIFY_RESET_OTP,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
];
let onUnauthorizedHandler: (() => void) | null = null;
let refreshPromise: Promise<string> | null = null;
export const setUnauthorizedHandler = (handler: () => void): void => {
  onUnauthorizedHandler = handler;
};
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = tokenUtil.getAccesstoken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);
const refreshAccessToken = async (): Promise<string> => {
  const { data } = await axios.post<ApiResponse<RefreshResponseData>>(
    `${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
    {},
    { withCredentials: true },
  );
  const newAccessToken = data.data?.accessToken;
  if (!newAccessToken) {
    throw new Error("Missing access token in refresh response");
  }
  tokenUtil.setAccessToken(newAccessToken);
  return newAccessToken;
};
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) =>
      Boolean(originalRequest.url?.includes(path)),
    );
    if (originalRequest._retry || isPublicAuthRequest) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      const newAccessToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      tokenUtil.clearAuthSession();
      if (onUnauthorizedHandler) {
        onUnauthorizedHandler();
      } else {
        window.location.href = ROUTES.LOGIN;
      }
      return Promise.reject(refreshError);
    }
  },
);