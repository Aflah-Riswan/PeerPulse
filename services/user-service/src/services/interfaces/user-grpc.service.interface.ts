import {
  GetUserByIdGrpcInput,
  GetUsersBatchGrpcInput,
  SearchUsersGrpcInput,
  UpdateUserSessionStatsInput,
  UserSummaryDto
} from "../../types/grpc-user.types.js";

export interface IUserGrpcService {
  getUserById(input: GetUserByIdGrpcInput): Promise<UserSummaryDto>;
  getUsersBatch(input: GetUsersBatchGrpcInput): Promise<UserSummaryDto[]>;
  searchUsers(input: SearchUsersGrpcInput): Promise<UserSummaryDto[]>;
  updateUserSessionStats(input: UpdateUserSessionStatsInput): Promise<UserSummaryDto>;
}
