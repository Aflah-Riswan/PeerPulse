import type { sendUnaryData, ServerUnaryCall } from "@grpc/grpc-js";
import { IUserGrpcService } from "../../../services/interfaces/user-grpc.service.interface.js";
import {
  GetUserByIdGrpcInput,
  GetUsersBatchGrpcInput,
  SearchUsersGrpcInput,
  UpdateUserSessionStatsInput,
  UserSummaryDto
} from "../../../types/grpc-user.types.js";
import { IUserGrpcHandler } from "../interfaces/user-grpc-handler.interface.js";
import { toGrpcServiceError } from "../mappers/user-grpc-error.mapper.js";

export class UserGrpcHandler implements IUserGrpcHandler {
  constructor(private readonly userGrpcService: IUserGrpcService) {}

  getUserById = async (
    call: ServerUnaryCall<GetUserByIdGrpcInput, { user: UserSummaryDto }>,
    callback: sendUnaryData<{ user: UserSummaryDto }>
  ): Promise<void> => {
    try {
      const user = await this.userGrpcService.getUserById({
        userId: call.request.userId ?? ""
      });
      callback(null, { user });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };

  getUsersBatch = async (
    call: ServerUnaryCall<GetUsersBatchGrpcInput, { users: UserSummaryDto[] }>,
    callback: sendUnaryData<{ users: UserSummaryDto[] }>
  ): Promise<void> => {
    try {
      const users = await this.userGrpcService.getUsersBatch({
        userIds: call.request.userIds ?? []
      });
      callback(null, { users });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };

  searchUsers = async (
    call: ServerUnaryCall<SearchUsersGrpcInput, { users: UserSummaryDto[] }>,
    callback: sendUnaryData<{ users: UserSummaryDto[] }>
  ): Promise<void> => {
    try {
      const users = await this.userGrpcService.searchUsers({
        query: call.request.query ?? "",
        excludeUserId: call.request.excludeUserId || undefined,
        limit: call.request.limit || 20
      });
      callback(null, { users });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };

  updateUserSessionStats = async (
    call: ServerUnaryCall<UpdateUserSessionStatsInput, { success: boolean; user: UserSummaryDto }>,
    callback: sendUnaryData<{ success: boolean; user: UserSummaryDto }>
  ): Promise<void> => {
    try {
      const user = await this.userGrpcService.updateUserSessionStats({
        userId: call.request.userId ?? "",
        incrementSessionsCompleted: Boolean(call.request.incrementSessionsCompleted),
        rating: call.request.rating && call.request.rating > 0 ? call.request.rating : undefined,
        reputationDelta: call.request.reputationDelta ?? 0
      });
      callback(null, { success: true, user });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };
}
