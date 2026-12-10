import {
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto,
  toAdminUserDetailResponseDto,
  toPaginatedAdminUserDto
} from "../../dtos/admin-user.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IAdminRepository } from "../../repositories/interface/admin.repository.interface.js";
import { AdminUpdateUserInput, AdminUserQueryParams } from "../../types/admin.user.types.js";
import { UserModerationStatus, UserRole } from "../../types/user.types.js";
import { IAdminService } from "../interfaces/admin-user.service.interface.js";

export class AdminUserService implements IAdminService {
  constructor(private readonly adminRepository: IAdminRepository) {}
  async getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto> {
    const result = await this.adminRepository.getAllUsers(params);
    return toPaginatedAdminUserDto(result);
  }
  async getUserById(userId: string): Promise<AdminUserDetailsResponseDto> {
    const user = await this.adminRepository.getUserById(userId);
    if (!user) {
      throw new AppError("User is not found", 404, true);
    }
    return toAdminUserDetailResponseDto(user);
  }
  async updateUser(
    userId: string,
    data: AdminUpdateUserInput,
    currentAdminId?: string
  ): Promise<AdminUserDetailsResponseDto | null> {
    if (currentAdminId && currentAdminId === userId) {
      if (data.roles && data.roles !== UserRole.ADMIN) {
        throw new AppError("You cant remove your own admin role", 400, true);
      }
      if (data.moderation?.status && data.moderation.status !== UserModerationStatus.ACTIVE) {
        throw new AppError("You cannot suspend or ban your own account", 400, true);
      }
    }
    const normalizedData: AdminUpdateUserInput = { ...data };
    if (data.moderation) {
      const moderation = { ...data.moderation };
      if (
        moderation.status === UserModerationStatus.SUSPENDED &&
        moderation.suspendedUntil &&
        moderation.suspendedUntil <= new Date()
      ) {
        throw new AppError("Suspension end date must be in the future", 400, true);
      }
      if (
        (moderation.status === UserModerationStatus.ACTIVE ||
          moderation.status === UserModerationStatus.BANNED) &&
        moderation.suspendedUntil === undefined
      ) {
        moderation.suspendedUntil = null;
      }

      normalizedData.moderation = moderation;
    }
    const updatedUser = await this.adminRepository.updateUser(userId, normalizedData);
    if (!updatedUser) {
      throw new AppError("User is not found", 404, true);
    }
    return toAdminUserDetailResponseDto(updatedUser);
  }
  async deleteUser(userId: string, currentAdminId?: string): Promise<void> {
    if (currentAdminId && currentAdminId === userId) {
      throw new AppError("You cannot delete your own account", 400, true);
    }
    const deletedUser = await this.adminRepository.deleteUser(userId);
    if (!deletedUser) {
      throw new AppError("User is not found", 404, true);
    }
  }
}
