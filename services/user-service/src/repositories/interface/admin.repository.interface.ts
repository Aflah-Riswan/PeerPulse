import { IUserDocument } from "../../models/user.models.js";
import {
  AdminUpdateUserInput,
  AdminUserQueryParams,
  PaginatedAdminUsers
} from "../../types/admin.user.types.js";

export interface IAdminRepository {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsers>;
  getUserById(userId: string): Promise<IUserDocument | null>;
  updateUser(userId: string, data: AdminUpdateUserInput): Promise<IUserDocument | null>;
  deleteUser(userId: string): Promise<IUserDocument | null>;
}
