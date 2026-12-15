import {
  AdminDashboardResponseDto,
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto
} from "../../dtos/admin-user.dtos.js";
import {
  AdminUpdateUserInput,
  AdminUserQueryParams,
  ApplyModerationActionInput
} from "../../types/admin.user.types.js";

export interface IAdminService {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto>;
  getUserById(userId: string): Promise<AdminUserDetailsResponseDto>;
  updateUser(
    userId: string,
    data: AdminUpdateUserInput,
    currentAdminId?: string
  ): Promise<AdminUserDetailsResponseDto | null>;
  applyModerationAction(
    userId: string,
    data: ApplyModerationActionInput,
    currentAdminId?: string
  ): Promise<AdminUserDetailsResponseDto>;
  getDashboard(): Promise<AdminDashboardResponseDto>;
  deleteUser(userId: string, currentAdminId?: string): Promise<void>;
}
