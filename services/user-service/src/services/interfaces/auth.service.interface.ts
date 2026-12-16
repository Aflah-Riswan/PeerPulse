import {
  ForgotPasswordDTO,
  LoginResponseDto,
  LoginUserDto,
  RefreshTokenResponseDto,
  RegisterUserDto,
  RequestOtpDto,
  ResetPasswordDTO,
  UserResponseDto,
  VerifyOtpDto,
  VerifyResetOtpDTO
} from "../../dtos/auth.dtos.js";

export interface IAuthService {
  register(input: RegisterUserDto): Promise<UserResponseDto>;
  login(input: LoginUserDto): Promise<LoginResponseDto>;
  requestOtp(input: RequestOtpDto): Promise<void>;
  verifyOtp(input: VerifyOtpDto): Promise<void>;
  resendOtp(input: RequestOtpDto): Promise<void>;
  refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponseDto>;
  verifyEventStreamUser(refreshToken: string): Promise<string>;
  forgotPassword(dto: ForgotPasswordDTO): Promise<void>;
  verifyResetOtp(dto: VerifyResetOtpDTO): Promise<void>;
  resetPassword(dto: ResetPasswordDTO): Promise<void>;
}
