import bcrypt from "bcrypt";
import {
  toUserHomeDto,
  toUserProfileDto,
  UserHomeDto,
  UserProfileDto
} from "../../dtos/user-profile.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserSearchClient } from "../../infrastructure/elasticsearch/interface/user-search.client.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { AuthProvider } from "../../types/user.types.js";
import { ChangePasswordDto } from "../../validators/user.validators.js";

import { IUserService } from "../interfaces/user.service.interface.js";
import { AUTH_CONSTANTS } from "../../constants/auth.constants.js";

export class UserService implements IUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userSearchClient: IUserSearchClient
  ) {}
  async getHomeData(userId: string): Promise<UserHomeDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError("User is not found", 404);
    }
    return toUserHomeDto(user, 0);
  }
  async getUserProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.userRepository.getProfile(userId);
    if (!user) {
      throw new AppError("user is not found", 404);
    }
    return toUserProfileDto(user);
  }
  async changePassword(userId: string, input: ChangePasswordDto): Promise<void> {
    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new AppError("User is not found", 404);
    }
    if (user.authProvider !== AuthProvider.LOCAL) {
      throw new AppError("Password change is not available for social login accounts", 400);
    }
    const isCurrentPasswordValid = await bcrypt.compare(input.currentPassword, user.passwordHashed);
    if (!isCurrentPasswordValid) {
      throw new AppError("Current password is incorrect", 401);
    }
    const isSamePassword = await bcrypt.compare(input.newPassword, user.passwordHashed);
    if (isSamePassword) {
      throw new AppError("New password must be different from your current password", 400);
    }
    const passwordHash = await bcrypt.hash(input.newPassword, AUTH_CONSTANTS.SALT_ROUNDS);
    await this.userRepository.updatePassword(userId, passwordHash);
  }
  async updateUserProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfileDto> {
    const updatedUser = await this.userRepository.updateProfile(userId, input);
    if (!updatedUser) {
      throw new AppError("User is not found", 404);
    }
    if (input.fullName !== undefined) {
      await this.userSearchClient.indexUser(updatedUser).catch((err) => {
        console.error("Failed to sync updated profile to Elasticsearch:", err);
      });
    }
    return toUserProfileDto(updatedUser);
  }
}
