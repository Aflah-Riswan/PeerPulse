import {
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto
} from "../../dtos/admin-user.dtos.js";
import { AdminUserQueryParams } from "../../types/admin.user.types.js";

export interface IAdminService {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto>;
  getUserById(userId: string): Promise<AdminUserDetailsResponseDto>;
}
