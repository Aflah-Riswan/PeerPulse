import {
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto
} from "../../dtos/admin-user.dtos.js";
import { AdminUpdateUserInput, AdminUserQueryParams } from "../../types/admin.user.types.js";

export interface IAdminService {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto>;
  getUserById(userId: string): Promise<AdminUserDetailsResponseDto>;
  updateUser(
    userId: string,
    data: AdminUpdateUserInput,
    currentAdminId?: string
  ): Promise<AdminUserDetailsResponseDto | null>;
  deleteUser(userId: string, currentAdminId?: string): Promise<void>;
}
