import { API_ENDPOINTS } from "../constants/api.constants";
import type { ApiResponse, ForgotPasswordRequest, LoginRequest, 
    LoginResponseData, RegisterRequest, ResendOtpRequest, 
    ResetPasswordRequest, VerifyOtpRequest,  
    VerifyResetOtpRequest } from "../types/user.types";

import { apiClient } from "./axios.instance";

export const authService = {
  async requestOtp(payload: ResendOtpRequest): Promise<ApiResponse> {
    const { data } = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.REQUEST_OTP, payload);
    return data;
  },

  async register(payload: RegisterRequest): Promise<ApiResponse> {
    const { data } = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.REGISTER, payload);
    console.log(data);
    return data;
  },

  async verifyOtp(payload: VerifyOtpRequest): Promise<ApiResponse> {
    const { data } = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, payload);
    return data;
  },

  async resendOtp(payload: ResendOtpRequest): Promise<ApiResponse> {
    const { data } = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.RESEND_OTP, payload);
    return data;
  },

  async login(payload: LoginRequest): Promise<ApiResponse<LoginResponseData>> {
    const { data } = await apiClient.post<ApiResponse<LoginResponseData>>(API_ENDPOINTS.AUTH.LOGIN, payload);
    return data;
  },
  forgotPassword: async (payload: ForgotPasswordRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
    return response.data;
  },

  verifyResetOtp: async (payload: VerifyResetOtpRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.VERIFY_RESET_OTP, payload);
    return response.data;
  },

  resetPassword: async (payload: ResetPasswordRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload);
    return response.data;
  },
  logout : async () : Promise<ApiResponse>=> {
   const  { data } = await apiClient.post<ApiResponse>(API_ENDPOINTS.AUTH.LOGOUT)
   return data 
  }
};
