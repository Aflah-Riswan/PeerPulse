import bcrypt from "bcrypt";
import crypto from "crypto";
import {
  RegisterUserDto,
  RequestOtpDto,
  toUserResponseDto,
  UserResponseDto,
  VerifyOtpDto
} from "../../dtos/auth.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import { IAuthService } from "../interfaces/auth.service.interface.js";
import { env } from "../../config/env.js";
import { IOtpRepository } from "../../repositories/interface/otp.repository.js";
import { AUTH_CONSTANTS } from "../../constants/auth.constants.js";
import { INotificationPublisher } from "../../infrastructure/notifications/interface/notification.publisher.interface.js";

export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly notificationPublisher: INotificationPublisher
  ) {}
  async register(input: RegisterUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("An account with this email is already existed ", 409);
    }
  
    const isVerified = await this.otpRepository.isEmailVerified(input.email);
    if (!isVerified) {
      throw new AppError(
        'Email is not verified. Please verify your email with OTP first',
        403
      );
    }

    const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
    const createdUser = await this.userRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash: hashedPassword,
      emailVerified: true
    });
    console.log(createdUser)
    await this.otpRepository.clearEmailVerified(input.email);
    return toUserResponseDto(createdUser);
  }
  async requestOtp(input: RequestOtpDto): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("User already existed", 409);
    }
    const isInCoolDown = await this.otpRepository.isInCoolDown(input.email);
    if (isInCoolDown) {
      throw new AppError("Please Wait 60 seconds before requesting another otp", 429);
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashOtp = await bcrypt.hash(otp, env.BCRYPT_SALT_ROUNDS);

    await this.otpRepository.saveOtp(input.email, hashOtp, AUTH_CONSTANTS.OTP_TTL_SECONDS);
    await this.otpRepository.setCoolDown(input.email, AUTH_CONSTANTS.OTP_COOLDOWN_SECONDS);
    await this.notificationPublisher.sendOtpEmail({
      email: input.email,
      otp,
      expiresInMinutes: AUTH_CONSTANTS.OTP_TTL_SECONDS
    });
  }
  async verifyOtp(input: VerifyOtpDto): Promise<void> {
    const record = await this.otpRepository.getOtp(input.email);
    console.log(record)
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
}
