import z from "zod";
import {
  registerUserSchema,
  requestOtpSchema,
  verifyOtpSchema
} from "../validators/auth.validators.js";
import { UserRole } from "../types/user.types.js";
import { IUserDocument } from "../models/user.models.js";

export type RegisterUserDto = z.infer<typeof registerUserSchema>;
export type RequestOtpDto = z.infer<typeof requestOtpSchema>;
export type VerifyOtpDto = z.infer<typeof verifyOtpSchema>;

export interface UserResponseDto {
  id: string;
  fullName: string;
  email: string;
  roles: UserRole;
  emailVerified: boolean;
  avatarUrl: string;
  createdAt: Date;
}

export const toUserResponseDto = (user: IUserDocument): UserResponseDto => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  roles: user.roles,
  emailVerified: user.emailVerified,
  avatarUrl: user.avatarUrl ?? "",
  createdAt: user.createdAt
});

export interface LoginUserDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  user: UserResponseDto;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponseDto {
  user : UserResponseDto
  accessToken: string;
}

export interface ForgotPasswordDTO {
  email: string;
}

export interface VerifyResetOtpDTO {
  email: string;
  otp: string;
}

export interface ResetPasswordDTO {
  email: string;
  newPassword: string;
}
