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
const FORCE_LOGOUT_CODES = new Set([
  "ACCOUNT_SUSPENDED",
  "ACCOUNT_BANNED",
  "ACCOUNT_DELETED",
]);

type UnauthorizedHandler = (reason?: string) => void;
let onUnauthorizedHandler: UnauthorizedHandler | null = null;
let refreshPromise: Promise<RefreshResponseData> | null = null;
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  onUnauthorizedHandler = handler;
};

const forceLogout = (reason?: string): void => {
  tokenUtil.clearAuthSession();
  void axios
    .post(`${API_BASE_URL}${API_ENDPOINTS.AUTH.LOGOUT}`, {}, { withCredentials: true })
    .catch(() => {});
  if (onUnauthorizedHandler) {
    onUnauthorizedHandler(reason);
  } else {
    window.location.href = ROUTES.LOGIN;
  }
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
     if (config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export const refreshSession = async (): Promise<RefreshResponseData> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const { data } = await axios.post<ApiResponse<RefreshResponseData>>(
        `${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
        {},
        { withCredentials: true },
      );
      const sessionData = data.data;
      if (!sessionData?.accessToken) {
        throw new Error("Missing access token in refresh response");
      }
      tokenUtil.setAccessToken(sessionData.accessToken);
      return sessionData;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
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
    const responseData = error.response?.data as { code?: string; message?: string } | undefined;
    if (responseData?.code && FORCE_LOGOUT_CODES.has(responseData.code)) {
      forceLogout(responseData.message);
      return Promise.reject(error);
    }
    originalRequest._retry = true;
    try {
      const { accessToken: newAccessToken } = await refreshSession();
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      const refreshData = axios.isAxiosError<{ code?: string; message?: string }>(refreshError)
        ? refreshError.response?.data
        : undefined;
      const reason =
        refreshData?.code && FORCE_LOGOUT_CODES.has(refreshData.code)
          ? refreshData.message
          : undefined;
      forceLogout(reason);
      return Promise.reject(refreshError);
    }
  },
);