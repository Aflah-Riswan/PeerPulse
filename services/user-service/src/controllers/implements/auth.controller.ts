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
import {
  AUTH_ERROR_CODES,
  REFRESH_COOKIE_MAX_AGE_MS,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_OPTIONS
} from "../../constants/auth.constants.js";
import { sseClientRegistry } from "../../services/implements/sse-client-registry.service.js";

const FORCE_LOGOUT_CODES = new Set<string>([
  AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
  AUTH_ERROR_CODES.ACCOUNT_BANNED,
  AUTH_ERROR_CODES.ACCOUNT_DELETED
]);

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
      await this.authService.resendOtp(req.body);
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
        success: true,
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

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        ...REFRESH_COOKIE_OPTIONS,
        maxAge: REFRESH_COOKIE_MAX_AGE_MS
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
      const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
      if (!token || typeof token !== "string" || !token.trim()) {
        throw new AppError("Refresh token is missing", 401);
      }

      const data = await this.authService.refreshAccessToken(token);

      res.status(200).json({
        success: true,
        message: "Access token refreshed successfully",
        data
      });
    } catch (error) {
      if (error instanceof AppError && error.code && FORCE_LOGOUT_CODES.has(error.code)) {
        res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
      }
      next(error);
    }
  };
  events = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!token || typeof token !== "string" || !token.trim()) {
      next(new AppError("Authentication required", 401));
      return;
    }

    let userId: string;
    try {
      userId = await this.authService.verifyEventStreamUser(token);
    } catch (error) {
      if (error instanceof AppError && error.code && FORCE_LOGOUT_CODES.has(error.code)) {
        res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders();
        res.write(
          `event: force-logout\ndata: ${JSON.stringify({ code: error.code, message: error.message })}\n\n`
        );
        res.end();
        return;
      }
      next(error);
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    res.write(": connected\n\n");

    sseClientRegistry.add(userId, res);

    const heartbeat = setInterval(() => {
      res.write(": ping\n\n");
    }, 25000);

    req.on("close", () => {
      clearInterval(heartbeat);
      sseClientRegistry.remove(userId, res);
    });
  };
  logout = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
      res.clearCookie(REFRESH_COOKIE_NAME, { ...REFRESH_COOKIE_OPTIONS, path: "/" });
      res.status(200).json({
        success: true,
        message: "Logged out successfully"
      });
    } catch (error) {
      next(error);
    }
  };
}
