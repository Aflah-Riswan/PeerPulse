import { Request, Response, NextFunction } from "express";
import { IAuthService } from "../../services/interfaces/auth.service.interface.js";
import { IAuthController } from "../interfaces/auth.controller.interface.js";
import {
  ForgotPasswordDTO,
  RegisterUserDto,
  RequestOtpDto,
  ResetPasswordDTO,
  VerifyOtpDto,
  VerifyResetOtpDTO
} from "../../dtos/auth.dtos.js";
import { loginSchema } from "../../validators/auth.validators.js";

import { AppError } from "../../errors/app-errors.js";

export class AuthController implements IAuthController {
  constructor(private readonly authService: IAuthService) {}

  requestOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.requestOtp(req.body as RequestOtpDto);
      res.status(200).json({
        success: true,
        message: "OTP sent your email"
      });
    } catch (error) {
      next(error);
    }
  };
  resendOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.requestOtp(req.body);
      res.status(200).json({
        success: true,
        message: "OTP sent you email "
      });
    } catch (error) {
      next(error);
    }
  };
  verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.verifyOtp(req.body as VerifyOtpDto);
      res.status(200).json({
        succes: true,
        message: "Email Verified Successfully"
      });
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: ForgotPasswordDTO = req.body;
      await this.authService.forgotPassword(dto);

      res.status(200).json({
        success: true,
        message: "Password reset OTP sent to your email."
      });
    } catch (error) {
      next(error);
    }
  };

  verifyResetOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: VerifyResetOtpDTO = req.body;
      await this.authService.verifyResetOtp(dto);

      res.status(200).json({
        success: true,
        message: "OTP verified successfully. You can now reset your password."
      });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: ResetPasswordDTO = req.body;
      await this.authService.resetPassword(dto);

      res.status(200).json({
        success: true,
        message: "Password reset successfully. Please log in."
      });
    } catch (error) {
      next(error);
    }
  };

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.authService.register(req.body as RegisterUserDto);
      res.status(201).json({
        success: true,
        message: "User registered Successfully",
        data: user
      });
    } catch (error) {
      console.log("error found in auth controller : ", error);
      next(error);
    }
  };
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = loginSchema.parse(req.body);
      const { user, accessToken, refreshToken } = await this.authService.login(parsed);
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user,
          accessToken
        }
      });
    } catch (error) {
      next(error);
    }
  };
  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refreshToken } = req.body as { refreshToken?: string };

      const data = await this.authService.refreshAccessToken(refreshToken as string);

      if (!refreshToken || typeof refreshToken !== "string" || !refreshToken.trim()) {
        throw new AppError("Refresh token is required", 400);
      }
      res.status(200).json({
        success: true,
        message: "Access token refreshed successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };
}
