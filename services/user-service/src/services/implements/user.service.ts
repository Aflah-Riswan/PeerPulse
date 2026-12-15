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

import { IUserService } from "../interfaces/user.service.interface.js";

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
