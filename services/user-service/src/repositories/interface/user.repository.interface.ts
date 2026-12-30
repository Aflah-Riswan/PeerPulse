import { IUserDocument } from "../../models/user.models.js";
import { UserSessionStatsDbUpdate } from "../../types/grpc-user.types.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { CreateUserInput, IUserCredential } from "../../types/user.types.js";
import { IBaseRepository } from "./base.repository.interface.js";

export interface IUserRepository extends IBaseRepository<IUserDocument, CreateUserInput> {
  findByEmail(email: string): Promise<IUserDocument | null>;
  markEmailVerified(id: string): Promise<IUserDocument | null>;
  findByEmailWithPassword(email: string): Promise<IUserDocument | null>;
  findByIdWithPassword(id: string): Promise<IUserDocument | null>;
  getProfile(id: string): Promise<IUserDocument | null>;
  updatePassword(id: string, passwordHash: string): Promise<IUserDocument | null>;
  updateProfile(id: string, data: UpdateUserProfileInput): Promise<IUserDocument | null>;
  updateAvatarUrl(id: string, avatarUrl: string): Promise<IUserDocument | null>;
  addCredentials(id: string, credentials: IUserCredential[]): Promise<IUserDocument | null>;
  removeCredential(id: string, credentialId: string): Promise<IUserDocument | null>;
  searchActiveUsers(
    query: string,
    excludeUserId?: string,
    limit?: number
  ): Promise<IUserDocument[]>;
  updateSessionStats(id: string, stats: UserSessionStatsDbUpdate): Promise<IUserDocument | null>;
}
