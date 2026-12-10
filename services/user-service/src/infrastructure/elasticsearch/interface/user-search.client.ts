import { IUserDocument } from "../../../models/user.models.js";
import { AdminUserQueryParams } from "../../../types/admin.user.types.js";

export interface UserSearchResult {
  userIds: string[];
  total: number;
}
export interface IUserSearchClient {
  indexUser(user: IUserDocument): Promise<void>;
  searchUserIds(params: AdminUserQueryParams): Promise<UserSearchResult>;
  deleteUser(userId: string): Promise<void>;
}
