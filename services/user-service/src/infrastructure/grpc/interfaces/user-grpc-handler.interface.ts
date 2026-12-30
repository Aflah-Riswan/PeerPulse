import type { sendUnaryData, ServerUnaryCall } from "@grpc/grpc-js";
import type {
  GetUserByIdGrpcInput,
  GetUsersBatchGrpcInput,
  SearchUsersGrpcInput,
  UpdateUserSessionStatsInput,
  UserSummaryDto
} from "../../../types/grpc-user.types.js";

export interface IUserGrpcHandler {
  getUserById(
    call: ServerUnaryCall<GetUserByIdGrpcInput, { user: UserSummaryDto }>,
    callback: sendUnaryData<{ user: UserSummaryDto }>
  ): Promise<void>;

  getUsersBatch(
    call: ServerUnaryCall<GetUsersBatchGrpcInput, { users: UserSummaryDto[] }>,
    callback: sendUnaryData<{ users: UserSummaryDto[] }>
  ): Promise<void>;

  searchUsers(
    call: ServerUnaryCall<SearchUsersGrpcInput, { users: UserSummaryDto[] }>,
    callback: sendUnaryData<{ users: UserSummaryDto[] }>
  ): Promise<void>;

  updateUserSessionStats(
    call: ServerUnaryCall<UpdateUserSessionStatsInput, { success: boolean; user: UserSummaryDto }>,
    callback: sendUnaryData<{ success: boolean; user: UserSummaryDto }>
  ): Promise<void>;
}
