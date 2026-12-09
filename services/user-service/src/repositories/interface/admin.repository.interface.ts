import { IUserDocument } from "../../models/user.models.js";
import { AdminUserQueryParams, PaginatedAdminUsers } from "../../types/admin.user.types.js";

export interface IAdminRepository {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsers>;
  getUserById(userId: string): Promise<IUserDocument | null>;
}
