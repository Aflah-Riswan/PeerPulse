import { Types } from "mongoose";
import { AppError } from "../../errors/app-errors.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import {
  GetUserByIdGrpcInput,
  GetUsersBatchGrpcInput,
  SearchUsersGrpcInput,
  UpdateUserSessionStatsInput,
  UserSummaryDto
} from "../../types/grpc-user.types.js";
import { IUserGrpcService } from "../interfaces/user-grpc.service.interface.js";
import { toUserSummaryDto } from "../mappers/user-summary.mapper.js";

export class UserGrpcService implements IUserGrpcService {
  constructor(private readonly userRepository: IUserRepository) {}

  async getUserById(input: GetUserByIdGrpcInput): Promise<UserSummaryDto> {
    if (!Types.ObjectId.isValid(input.userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    return toUserSummaryDto(user);
  }

  async getUsersBatch(input: GetUsersBatchGrpcInput): Promise<UserSummaryDto[]> {
    const users = await this.userRepository.findByIds(input.userIds);
    return users.map(toUserSummaryDto);
  }

  async searchUsers(input: SearchUsersGrpcInput): Promise<UserSummaryDto[]> {
    const users = await this.userRepository.searchActiveUsers(
      input.query,
      input.excludeUserId,
      input.limit
    );
    return users.map(toUserSummaryDto);
  }

  async updateUserSessionStats(input: UpdateUserSessionStatsInput): Promise<UserSummaryDto> {
    if (!Types.ObjectId.isValid(input.userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    let totalReviewsCount = user.totalReviewsCount;
    let averageRating = user.averageRating;

    if (input.rating !== undefined && input.rating >= 1 && input.rating <= 5) {
      const nextCount = totalReviewsCount + 1;
      const weightedSum = averageRating * totalReviewsCount + input.rating;
      totalReviewsCount = nextCount;
      averageRating = Number((weightedSum / nextCount).toFixed(2));
    }

    const sessionsCompleted = input.incrementSessionsCompleted
      ? user.sessionsCompleted + 1
      : user.sessionsCompleted;

    const reputationDelta = input.reputationDelta ?? 0;
    const reputationScore = Math.max(0, user.reputationScore + reputationDelta);

    const updated = await this.userRepository.updateSessionStats(input.userId, {
      sessionsCompleted,
      averageRating,
      totalReviewsCount,
      reputationScore
    });

    if (!updated) {
      throw new AppError("Failed to update user stats", 500);
    }

    return toUserSummaryDto(updated);
  }
}
