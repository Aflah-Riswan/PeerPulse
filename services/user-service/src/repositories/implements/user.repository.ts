import { IUserDocument, UserModel } from "../../models/user.models.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { CreateUserInput, IUserCredential } from "../../types/user.types.js";
import { IUserRepository } from "../interface/user.repository.interface.js";
import { BaseRepository } from "./base.repository.js";

export class UserRepository
  extends BaseRepository<IUserDocument, CreateUserInput>
  implements IUserRepository
{
  constructor() {
    super(UserModel);
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return this.findOne({ email });
  }

  override async create(data: CreateUserInput): Promise<IUserDocument> {
    return this.model.create({
      fullName: data.fullName,
      email: data.email,
      passwordHashed: data.passwordHash,
      emailVerified: data.emailVerified ?? false
    });
  }

  async markEmailVerified(id: string): Promise<IUserDocument | null> {
    return this.updateById(id, { $set: { emailVerified: true } });
  }

  async findByEmailWithPassword(email: string): Promise<IUserDocument | null> {
    return this.findOne({ email }, "+passwordHashed");
  }

  async findByIdWithPassword(id: string): Promise<IUserDocument | null> {
    return this.findById(id, "+passwordHashed");
  }

  async updatePassword(id: string, passwordHash: string): Promise<IUserDocument | null> {
    return this.updateById(id, { $set: { passwordHashed: passwordHash } });
  }

  async getProfile(id: string): Promise<IUserDocument | null> {
    return this.findById(id);
  }

  async updateProfile(id: string, data: UpdateUserProfileInput): Promise<IUserDocument | null> {
    const updateFields: Record<string, unknown> = {};
    if (data.fullName !== undefined) {
      updateFields.fullName = data.fullName;
    }
    if (data.avatarUrl !== undefined) {
      updateFields.avatarUrl = data.avatarUrl;
    }
    if (data.tagline !== undefined) {
      updateFields.tagline = data.tagline;
    }
    if (data.bio !== undefined) {
      updateFields.bio = data.bio;
    }
    if (data.highlightedSkills !== undefined) {
      updateFields.highlightedSkils = data.highlightedSkills;
    }
    if (data.preferredLanguage !== undefined) {
      updateFields.preferredLanguage = data.preferredLanguage;
    }
    if (data.preferences?.theme !== undefined) {
      updateFields["preferences.theme"] = data.preferences.theme;
    }

    if (Object.keys(updateFields).length === 0) {
      return this.findById(id);
    }

    return this.updateById(id, { $set: updateFields });
  }

  async updateAvatarUrl(id: string, avatarUrl: string): Promise<IUserDocument | null> {
    return this.updateById(id, { $set: { avatarUrl } });
  }

  async addCredentials(id: string, credentials: IUserCredential[]): Promise<IUserDocument | null> {
    return this.updateById(id, { $push: { credentials: { $each: credentials } } });
  }

  async removeCredential(id: string, credentialId: string): Promise<IUserDocument | null> {
    return this.updateById(id, { $pull: { credentials: { _id: credentialId } } });
  }
}
