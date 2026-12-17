import bcrypt from "bcrypt";
import crypto from "crypto";
import {
  ForgotPasswordDTO,
  LoginResponseDto,
  LoginUserDto,
  RefreshTokenResponseDto,
  RegisterUserDto,
  RequestOtpDto,
  ResetPasswordDTO,
  toUserResponseDto,
  UserResponseDto,
  VerifyOtpDto,
  VerifyResetOtpDTO
} from "../../dtos/auth.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import { IAuthService } from "../interfaces/auth.service.interface.js";
import { env } from "../../config/env.js";
import { IOtpRepository } from "../../repositories/interface/otp.repository.js";
import { AUTH_CONSTANTS, AUTH_ERROR_CODES } from "../../constants/auth.constants.js";
import { INotificationClient } from "../../infrastructure/notifications/interface/notification.client.js";
import { ITokenService } from "../interfaces/token.service.interface.js";
import { IUserSearchClient } from "../../infrastructure/elasticsearch/interface/user-search.client.js";
import { getModerationRestriction } from "../../utils/moderation.utils.js";

export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly notificationClient: INotificationClient,
    private readonly tokenService: ITokenService,
    private readonly userSearchClient: IUserSearchClient
  ) {}

  private async generateAndSendOtp(email: string): Promise<void> {
    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedOtp = await bcrypt.hash(otp, env.BCRYPT_SALT_ROUNDS);
    await this.otpRepository.saveOtp(email, hashedOtp, AUTH_CONSTANTS.OTP_TTL_SECONDS);
    try {
      await this.notificationClient.sendOtpEmail({
        email,
        otp,
        expiresInMinutes: Math.floor(AUTH_CONSTANTS.OTP_TTL_SECONDS / 60)
      });
    } catch (error) {
      await this.otpRepository.deleteOtp(email);
      throw error;
    }
    await this.otpRepository.setCoolDown(email, AUTH_CONSTANTS.OTP_COOLDOWN_SECONDS);
  }
  async register(input: RegisterUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("An account with this email is already existed ", 409);
    }

    const isVerified = await this.otpRepository.isEmailVerified(input.email);
    if (!isVerified) {
      throw new AppError("Email is not verified. Please verify your email with OTP first", 403);
    }

    const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
    const createdUser = await this.userRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash: hashedPassword,
      emailVerified: true
    });

    await this.userSearchClient.indexUser(createdUser).catch((err) => {
      console.error("Failed to index user in Elasticsearch:", err);
    });

    await this.otpRepository.clearEmailVerified(input.email);
    return toUserResponseDto(createdUser);
  }
  async requestOtp(input: RequestOtpDto): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("User Already Existed ", 409);
    }
    const isInCoolDown = await this.otpRepository.isInCoolDown(input.email);
    if (isInCoolDown) {
      throw new AppError("Please wait 60 seconds before requesting another OTP", 429);
    }
    await this.generateAndSendOtp(input.email);
  }

  async resendOtp(input: RequestOtpDto): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("User Already Existed", 409);
    }
    const isEmailVerified = await this.otpRepository.isEmailVerified(input.email);
    if (isEmailVerified) {
      throw new AppError(" User Already verified please login", 400);
    }
    const isInCoolDown = await this.otpRepository.isInCoolDown(input.email);
    if (isInCoolDown) {
      throw new AppError("Please wait 60 seconds before requesting another OTP", 429);
    }
    await this.generateAndSendOtp(input.email);
  }

  async verifyOtp(input: VerifyOtpDto): Promise<void> {
    const record = await this.otpRepository.getOtp(input.email);

    if (!record) {
      throw new AppError("Otp is not requested or expired", 400);
    }

    if (record.attempts >= AUTH_CONSTANTS.MAX_OTP_ATEEMPTS) {
      await this.otpRepository.deleteOtp(input.email);
      throw new AppError("Too Many reauests please request for new otp", 429);
    }
    const isMatch = await bcrypt.compare(input.otp, record.otpHash);
    if (!isMatch) {
      await this.otpRepository.increamentAttempt(input.email);
      throw new AppError("invalid OTP", 400);
    }
    await this.otpRepository.deleteOtp(input.email);
    await this.otpRepository.markEmailVerified(
      input.email,
      AUTH_CONSTANTS.EMAIL_VERIFIED_TTL_SECONDS
    );
  }
  async login(input: LoginUserDto): Promise<LoginResponseDto> {
    const user = await this.userRepository.findByEmailWithPassword(input.email);
    if (!user) {
      throw new AppError("Invalid Email or Password", 401);
    }
    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHashed);
    if (!isPasswordValid) {
      throw new AppError("Invalid Password", 401);
    }
    const restriction = getModerationRestriction(user.moderation);
    if (restriction) {
      throw new AppError(restriction.message, 403, true, restriction.code);
    }
    const tokens = this.tokenService.generateTokens({
      userId: user._id.toString(),
      email: user.email,
      role: user.roles
    });
    return {
      user: toUserResponseDto(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    };
  }
  async refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponseDto> {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);
    const user = await this.userRepository.findById(payload.userId);
    if (!user) {
      throw new AppError("Account no longer exists.", 401, true, AUTH_ERROR_CODES.ACCOUNT_DELETED);
    }
    const restriction = getModerationRestriction(user.moderation);
    if (restriction) {
      throw new AppError(restriction.message, 401, true, restriction.code);
    }
    const tokens = this.tokenService.generateTokens({
      userId: user._id.toString(),
      email: user.email,
      role: user.roles
    });

    return {
      user: toUserResponseDto(user),
      accessToken: tokens.accessToken
    };
  }
  async verifyEventStreamUser(refreshToken: string): Promise<string> {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);
    const user = await this.userRepository.findById(payload.userId);
    if (!user) {
      throw new AppError("Account no longer exists.", 401, true, AUTH_ERROR_CODES.ACCOUNT_DELETED);
    }
    const restriction = getModerationRestriction(user.moderation);
    if (restriction) {
      throw new AppError(restriction.message, 401, true, restriction.code);
    }
    return user._id.toString();
  }
  async forgotPassword(dto: ForgotPasswordDTO): Promise<void> {
    const { email } = dto;
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError("User is not existed in this email", 404);
    }
    const isInCoolDown = await this.otpRepository.isInCoolDown(email, "reset");
    if (isInCoolDown) {
      throw new AppError("Please wait before requesting another OTP", 429);
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, AUTH_CONSTANTS.SALT_ROUNDS);
    await this.otpRepository.saveOtp(email, otpHash, AUTH_CONSTANTS.OTP_TTL_SECONDS, "reset");
    try {
      await this.notificationClient.sendOtpEmail({
        email,
        otp,
        expiresInMinutes: Math.floor(AUTH_CONSTANTS.OTP_TTL_SECONDS / 60)
      });
    } catch (error) {
      await this.otpRepository.deleteOtp(email, "reset");
      throw error;
    }
    await this.otpRepository.setCoolDown(email, AUTH_CONSTANTS.OTP_COOLDOWN_SECONDS, "reset");
  }

  async verifyResetOtp(dto: VerifyResetOtpDTO): Promise<void> {
    const { email, otp } = dto;
    const record = await this.otpRepository.getOtp(email, "reset");
    if (!record) {
      throw new AppError("Otp is not requested or expired", 400);
    }

    if (record.attempts >= AUTH_CONSTANTS.MAX_OTP_ATEEMPTS) {
      await this.otpRepository.deleteOtp(email, "reset");
      throw new AppError("Maximum OTP attempts exceeded. Please request a new code ", 429);
    }

    const isOtpValid = await bcrypt.compare(otp, record.otpHash);
    if (!isOtpValid) {
      const attempts = await this.otpRepository.increamentAttempt(email, "reset");
      if (attempts >= AUTH_CONSTANTS.MAX_OTP_ATEEMPTS) {
        await this.otpRepository.deleteOtp(email, "reset");
      }
      throw new AppError("Invalid OTP. Please check and try again.", 401);
    }
    await this.otpRepository.deleteOtp(email, "reset");
    await this.otpRepository.markEmailVerified(
      email,
      AUTH_CONSTANTS.EMAIL_VERIFIED_TTL_SECONDS,
      "reset"
    );
  }
  async resetPassword(dto: ResetPasswordDTO): Promise<void> {
    const { email, newPassword } = dto;

    const isVerified = await this.otpRepository.isEmailVerified(email, "reset");
    if (!isVerified) {
      throw new AppError(
        "OTP verification required or expired. Please verify your email again.",
        400
      );
    }
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError("User not found.", 404);
    }
    const passwordHash = await bcrypt.hash(newPassword, AUTH_CONSTANTS.SALT_ROUNDS);
    await this.userRepository.updatePassword(user._id.toString(), passwordHash);
    await this.otpRepository.clearEmailVerified(email, "reset");
  }
}
