import {
  LoginResponseDto,
  LoginUserDto,
  RefreshTokenResponseDto,
  RegisterUserDto,
  RequestOtpDto,
  UserResponseDto,
  VerifyOtpDto
} from "../../dtos/auth.dtos.js";

export interface IAuthService {
  register(input: RegisterUserDto): Promise<UserResponseDto>;
  login(input: LoginUserDto): Promise<LoginResponseDto>;
  requestOtp(input: RequestOtpDto): Promise<void>;
  verifyOtp(input: VerifyOtpDto): Promise<void>;
  resendOtp(input:RequestOtpDto) :Promise<void>
  refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponseDto>;
}
