import { AdminUserQueryParams, PaginatedAdminUsers } from "../../types/admin.user.types.js";

export interface IAdminRepository {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsers>;
}
