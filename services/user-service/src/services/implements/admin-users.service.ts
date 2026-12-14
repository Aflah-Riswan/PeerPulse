import {
  AdminDashboardResponseDto,
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto,
  toAdminDashboardDto,
  toAdminUserDetailResponseDto,
  toPaginatedAdminUserDto
} from "../../dtos/admin-user.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IAdminRepository } from "../../repositories/interface/admin.repository.interface.js";
import {
  AdminUpdateUserInput,
  AdminUserQueryParams,
  ApplyModerationActionInput,
  ModerationUserUpdate
} from "../../types/admin.user.types.js";
import { ModerationAction, UserModerationStatus } from "../../types/moderation.types.js";
import { UserRole } from "../../types/user.types.js";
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
    const history = await this.adminRepository.getModerationHistoryByUserId(userId);
    return toAdminUserDetailResponseDto(user, history);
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
    }
    const updatedUser = await this.adminRepository.updateUser(userId, data);
    if (!updatedUser) {
      throw new AppError("User is not found", 404, true);
    }
    const history = await this.adminRepository.getModerationHistoryByUserId(userId);
    return toAdminUserDetailResponseDto(updatedUser, history);
  }

  async applyModerationAction(
    userId: string,
    data: ApplyModerationActionInput,
    currentAdminId?: string
  ): Promise<AdminUserDetailsResponseDto> {
    if (currentAdminId && currentAdminId === userId && data.action !== ModerationAction.ACTIVATED) {
      throw new AppError("You cannot moderate your own account", 400, true);
    }

    const user = await this.adminRepository.getUserById(userId);
    if (!user) {
      throw new AppError("User is not found", 404, true);
    }

    const currentStatus = user.moderation?.status ?? UserModerationStatus.ACTIVE;
    let moderationUpdate: ModerationUserUpdate;

    switch (data.action) {
      case ModerationAction.WARNING:
        moderationUpdate = { incrementStrikes: true };
        break;

      case ModerationAction.SUSPENDED:
        if (currentStatus === UserModerationStatus.BANNED) {
          throw new AppError("Lift the ban before suspending this user", 400, true);
        }
        if (!data.suspendedUntil || data.suspendedUntil <= new Date()) {
          throw new AppError("Suspension end date must be in the future", 400, true);
        }
        moderationUpdate = {
          status: UserModerationStatus.SUSPENDED,
          suspendedUntil: data.suspendedUntil,
          suspendCreatedAt: new Date()
        };
        break;

      case ModerationAction.BANNED:
        if (currentStatus === UserModerationStatus.BANNED) {
          throw new AppError("User is already banned", 400, true);
        }
        moderationUpdate = {
          status: UserModerationStatus.BANNED,
          suspendedUntil: null,
          suspendCreatedAt: null
        };
        break;

      case ModerationAction.ACTIVATED:
        if (currentStatus === UserModerationStatus.ACTIVE) {
          throw new AppError("User is already active", 400, true);
        }
        moderationUpdate = {
          status: UserModerationStatus.ACTIVE,
          suspendedUntil: null,
          suspendCreatedAt: null
        };
        break;
    }

    const updatedUser = await this.adminRepository.applyModerationAction(userId, moderationUpdate, {
      action: data.action,
      reason: data.reason
    });
    if (!updatedUser) {
      throw new AppError("User is not found", 404, true);
    }

    const history = await this.adminRepository.getModerationHistoryByUserId(userId);
    return toAdminUserDetailResponseDto(updatedUser, history);
  }

  async getDashboard(): Promise<AdminDashboardResponseDto> {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgoStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29)
    );
    const raw = await this.adminRepository.getDashboardStats(sevenDaysAgo, thirtyDaysAgoStart);
    return toAdminDashboardDto(raw, thirtyDaysAgoStart);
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
