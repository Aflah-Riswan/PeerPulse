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
import { ReviewCredentialDto } from "../../validators/admin.validators.js";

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
  reviewCredential(
    userId: string,
    credentialId: string,
    input: ReviewCredentialDto
  ): Promise<AdminUserDetailsResponseDto>;
  deleteUser(userId: string, currentAdminId?: string): Promise<void>;
}
