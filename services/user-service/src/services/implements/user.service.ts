import bcrypt from "bcrypt";
import path from "path";
import {
  toUserHomeDto,
  toUserProfileDto,
  UserHomeDto,
  UserProfileDto
} from "../../dtos/user-profile.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserDocument } from "../../models/user.models.js";
import { IUserSearchClient } from "../../infrastructure/elasticsearch/interface/user-search.client.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { AuthProvider, CredentialStatus, IUserCredential } from "../../types/user.types.js";
import { ChangePasswordDto } from "../../validators/user.validators.js";

import { IUserService } from "../interfaces/user.service.interface.js";
import { AUTH_CONSTANTS } from "../../constants/auth.constants.js";
import { UPLOAD_CONSTANTS } from "../../constants/upload.constants.js";
import { IStorageService } from "../../infrastructure/storage/interfaces/storage.service.interface.js";

export class UserService implements IUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userSearchClient: IUserSearchClient,
    private readonly storageService: IStorageService
  ) {}
  private sanitizeFileName(originalName: string): string {
    const baseName = path.basename(originalName).trim();
    return (baseName || "document").slice(0, 200);
  }
  private async toSignedProfileDto(user: IUserDocument): Promise<UserProfileDto> {
    const profile = toUserProfileDto(user);
    const credentials = await Promise.all(
      profile.credentials.map(async (cred) => ({
        ...cred,
        fileUrl: await this.storageService.getSignedReadUrl(cred.fileUrl)
      }))
    );
    return {
      ...profile,
      credentials
    };
  }
  async getHomeData(userId: string): Promise<UserHomeDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError("User is not found", 404);
    }
    return toUserHomeDto(user, 0);
  }
  async getUserProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.userRepository.getProfile(userId);
    if (!user) {
      throw new AppError("user is not found", 404);
    }
    return this.toSignedProfileDto(user);
  }
  async changePassword(userId: string, input: ChangePasswordDto): Promise<void> {
    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new AppError("User is not found", 404);
    }
    if (user.authProvider !== AuthProvider.LOCAL) {
      throw new AppError("Password change is not available for social login accounts", 400);
    }
    const isCurrentPasswordValid = await bcrypt.compare(input.currentPassword, user.passwordHashed);
    if (!isCurrentPasswordValid) {
      throw new AppError("Current password is incorrect", 401);
    }
    const isSamePassword = await bcrypt.compare(input.newPassword, user.passwordHashed);
    if (isSamePassword) {
      throw new AppError("New password must be different from your current password", 400);
    }
    const passwordHash = await bcrypt.hash(input.newPassword, AUTH_CONSTANTS.SALT_ROUNDS);
    await this.userRepository.updatePassword(userId, passwordHash);
  }
  async updateUserProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfileDto> {
    const updatedUser = await this.userRepository.updateProfile(userId, input);
    if (!updatedUser) {
      throw new AppError("User is not found", 404);
    }
    if (input.fullName !== undefined) {
      await this.userSearchClient.indexUser(updatedUser).catch((err) => {
        console.error("Failed to sync updated profile to Elasticsearch:", err);
      });
    }
    return this.toSignedProfileDto(updatedUser);
  }
  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<UserProfileDto> {
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw new AppError("User is not found", 404);
    }

    const previousAvatarUrl = existingUser.avatarUrl ?? "";
    const uploaded = await this.storageService.uploadFile({
      buffer: file.buffer,
      mimeType: file.mimetype,
      folder: UPLOAD_CONSTANTS.AVATAR.FOLDER,
      ownerId: userId
    });

    const updatedUser = await this.userRepository.updateAvatarUrl(userId, uploaded.url);
    if (!updatedUser) {
      await this.storageService.deleteFileByUrl(uploaded.url).catch((err: unknown) => {
        console.error("Failed to rollback avatar upload in S3:", err);
      });
      throw new AppError("User is not found", 404);
    }

    if (previousAvatarUrl) {
      await this.storageService.deleteFileByUrl(previousAvatarUrl).catch((err: unknown) => {
        console.error("Failed to delete previous avatar from S3:", err);
      });
    }

    return this.toSignedProfileDto(updatedUser);
  }

  async uploadCredentials(userId: string, files: Express.Multer.File[]): Promise<UserProfileDto> {
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw new AppError("User is not found", 404);
    }

    const currentCount = existingUser.credentials?.length ?? 0;
    if (currentCount + files.length > UPLOAD_CONSTANTS.CREDENTIAL.MAX_COUNT) {
      throw new AppError(
        `You can store at most ${UPLOAD_CONSTANTS.CREDENTIAL.MAX_COUNT} credentials`,
        400
      );
    }

    const uploadedUrls: string[] = [];
    const newCredentials: IUserCredential[] = [];

    try {
      for (const file of files) {
        const uploaded = await this.storageService.uploadFile({
          buffer: file.buffer,
          mimeType: file.mimetype,
          folder: UPLOAD_CONSTANTS.CREDENTIAL.FOLDER,
          ownerId: userId
        });
        uploadedUrls.push(uploaded.url);
        newCredentials.push({
          fileName: this.sanitizeFileName(file.originalname),
          fileurl: uploaded.url,
          fileType: file.mimetype,
          fileSize: file.size,
          status: CredentialStatus.PENDING,
          uploadedAt: new Date(),
          reviewedAt: null,
          rejectedAt: null,
          rejectionReason: null
        });
      }

      const updatedUser = await this.userRepository.addCredentials(userId, newCredentials);
      if (!updatedUser) {
        throw new AppError("User is not found", 404);
      }

      return this.toSignedProfileDto(updatedUser);
    } catch (error) {
      await Promise.all(
        uploadedUrls.map((url) =>
          this.storageService.deleteFileByUrl(url).catch((err: unknown) => {
            console.error("Failed to rollback credential upload in S3:", err);
          })
        )
      );
      throw error;
    }
  }

  async deleteCredential(userId: string, credentialId: string): Promise<UserProfileDto> {
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw new AppError("User is not found", 404);
    }

    const target = existingUser.credentials.find((cred) => cred._id?.toString() === credentialId);
    if (!target) {
      throw new AppError("Credential not found", 404);
    }

    const updatedUser = await this.userRepository.removeCredential(userId, credentialId);
    if (!updatedUser) {
      throw new AppError("User is not found", 404);
    }

    await this.storageService.deleteFileByUrl(target.fileurl).catch((err: unknown) => {
      console.error("Failed to delete credential from S3:", err);
    });

    return this.toSignedProfileDto(updatedUser);
  }
}
