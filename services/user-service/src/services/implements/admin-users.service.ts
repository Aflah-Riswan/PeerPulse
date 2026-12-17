import { AUTH_ERROR_CODES } from "../../constants/auth.constants.js";
import {
  AdminDashboardResponseDto,
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto,
  toAdminDashboardDto,
  toAdminUserDetailResponseDto,
  toPaginatedAdminUserDto
} from "../../dtos/admin-user.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IStorageService } from "../../infrastructure/storage/interfaces/storage.service.interface.js";
import { IAdminRepository } from "../../repositories/interface/admin.repository.interface.js";
import {
  AdminUpdateUserInput,
  AdminUserQueryParams,
  ApplyModerationActionInput,
  ModerationUserUpdate
} from "../../types/admin.user.types.js";
import { ModerationAction, UserModerationStatus } from "../../types/moderation.types.js";
import { CredentialStatus, UserRole } from "../../types/user.types.js";
import { ReviewCredentialDto } from "../../validators/admin.validators.js";
import { IAdminService } from "../interfaces/admin-user.service.interface.js";
import { ISessionRevocationService } from "../interfaces/session-revocation.service.interface.js";

export class AdminUserService implements IAdminService {
  constructor(
    private readonly adminRepository: IAdminRepository,
    private readonly storageService: IStorageService,
    private readonly sessionRevocation: ISessionRevocationService
  ) {}

  private async signCredentials<T extends { fileUrl: string }>(docs: T[]): Promise<T[]> {
    return Promise.all(
      docs.map(async (doc) => ({
        ...doc,
        fileUrl: await this.storageService.getSignedReadUrl(doc.fileUrl)
      }))
    );
  }

  private async toSignedDetailDto(
    dto: AdminUserDetailsResponseDto
  ): Promise<AdminUserDetailsResponseDto> {
    return {
      ...dto,
      credentials: await this.signCredentials(dto.credentials)
    };
  }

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
    return this.toSignedDetailDto(toAdminUserDetailResponseDto(user, history));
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
    return this.toSignedDetailDto(toAdminUserDetailResponseDto(updatedUser, history));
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

    if (data.action === ModerationAction.SUSPENDED) {
      await this.sessionRevocation.revokeUser({
        userId,
        status: UserModerationStatus.SUSPENDED,
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: "Your account has been suspended by an admin.",
        suspendedUntil: data.suspendedUntil
      });
    } else if (data.action === ModerationAction.BANNED) {
      await this.sessionRevocation.revokeUser({
        userId,
        status: UserModerationStatus.BANNED,
        code: AUTH_ERROR_CODES.ACCOUNT_BANNED,
        message: "Your account has been banned by an admin."
      });
    } else if (data.action === ModerationAction.ACTIVATED) {
      await this.sessionRevocation.clearRevocation(userId);
    }

    const history = await this.adminRepository.getModerationHistoryByUserId(userId);
    return this.toSignedDetailDto(toAdminUserDetailResponseDto(updatedUser, history));
  }

  async getDashboard(): Promise<AdminDashboardResponseDto> {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgoStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29)
    );
    const raw = await this.adminRepository.getDashboardStats(sevenDaysAgo, thirtyDaysAgoStart);
    const dto = toAdminDashboardDto(raw, thirtyDaysAgoStart);
    const pendingVerifications = await Promise.all(
      dto.pendingVerifications.map(async (item) => ({
        ...item,
        documents: await this.signCredentials(item.documents)
      }))
    );
    return {
      ...dto,
      pendingVerifications
    };
  }

  async reviewCredential(
    userId: string,
    credentialId: string,
    input: ReviewCredentialDto
  ): Promise<AdminUserDetailsResponseDto> {
    const user = await this.adminRepository.getUserById(userId);
    if (!user) {
      throw new AppError("User is not found", 404, true);
    }

    const target = user.credentials.find((cred) => cred._id?.toString() === credentialId);
    if (!target) {
      throw new AppError("Credential not found", 404, true);
    }

    const now = new Date();
    const nextStatus =
      input.action === "approve" ? CredentialStatus.APPROVED : CredentialStatus.REJECTED;

    const hasApprovedCredential = user.credentials.some((cred) => {
      const id = cred._id?.toString();
      const status = id === credentialId ? nextStatus : cred.status;
      return status === CredentialStatus.APPROVED;
    });

    const updatedUser = await this.adminRepository.updateCredentialReview(userId, credentialId, {
      status: nextStatus,
      reviewedAt: now,
      rejectedAt: input.action === "reject" ? now : null,
      rejectionReason: input.action === "reject" ? (input.rejectionReason ?? null) : null,
      isVerifiedMentor: hasApprovedCredential
    });

    if (!updatedUser) {
      throw new AppError("Credential not found", 404, true);
    }

    const history = await this.adminRepository.getModerationHistoryByUserId(userId);
    return this.toSignedDetailDto(toAdminUserDetailResponseDto(updatedUser, history));
  }

  async deleteUser(userId: string, currentAdminId?: string): Promise<void> {
    if (currentAdminId && currentAdminId === userId) {
      throw new AppError("You cannot delete your own account", 400, true);
    }
    const deletedUser = await this.adminRepository.deleteUser(userId);
    if (!deletedUser) {
      throw new AppError("User is not found", 404, true);
    }
    await this.sessionRevocation.revokeUser({
      userId,
      status: "deleted",
      code: AUTH_ERROR_CODES.ACCOUNT_DELETED,
      message: "Your account has been deleted by an admin."
    });
  }
}
