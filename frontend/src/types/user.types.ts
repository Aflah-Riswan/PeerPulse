
export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  roles: UserRole;
  avatarUrl?: string;
}

export interface RegisterRequest {
    fullName : string,
    email : string,
    password : string
}
export interface VerifyOtpRequest {
    email : string,
    otp :string
}
export interface ResendOtpRequest {
    email : string
}
export interface  LoginRequest {
    email : string
    password : string
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface LoginResponseData {
  user: AuthUser;
  accessToken: string;
}

export interface RefreshResponseData {
  user:AuthUser
  accessToken: string;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  pendingEmail: string | null;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

export interface MessageResponse {
  success: boolean;
  message: string;
}

