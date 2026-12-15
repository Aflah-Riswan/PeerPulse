import { UserHomeDto, UserProfileDto } from "../../dtos/user-profile.dtos.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { ChangePasswordDto } from "../../validators/user.validators.js";

export interface IUserService {
  getHomeData(userId: string): Promise<UserHomeDto>;
  changePassword(userId: string, input: ChangePasswordDto): Promise<void>;
  getUserProfile(userId: string): Promise<UserProfileDto>;
  updateUserProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfileDto>;
  uploadAvatar(userId: string, file: Express.Multer.File): Promise<UserProfileDto>;
  uploadCredentials(userId: string, files: Express.Multer.File[]): Promise<UserProfileDto>;
  deleteCredential(userId: string, credentialId: string): Promise<UserProfileDto>;
}
