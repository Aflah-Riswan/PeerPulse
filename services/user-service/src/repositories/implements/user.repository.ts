import { IUserDocument, UserModel } from "../../models/user.models.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { CreateUserInput, IUserCredential } from "../../types/user.types.js";
import { IUserRepository } from "../interface/user.repository.interface.js";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ email });
  }
  async findById(id: string): Promise<IUserDocument | null> {
    return UserModel.findById(id);
  }
  async create(data: CreateUserInput): Promise<IUserDocument> {
    return UserModel.create({
      fullName: data.fullName,
      email: data.email,
      passwordHashed: data.passwordHash,
      emailVerified: data.emailVerified ?? false
    });
  }
  async markEmailVerified(id: string): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(id, { $set: { emailVerified: true } }, { new: true });
  }
  async findByEmailWithPassword(email: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ email }).select("+passwordHashed");
  }
  async findByIdWithPassword(id: string): Promise<IUserDocument | null> {
    return UserModel.findById(id).select("+passwordHashed");
  }
  async updatePassword(id: string, passwordHash: string): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(
      id,
      { $set: { passwordHashed: passwordHash } },
      { new: true }
    );
  }
  async getProfile(id: string): Promise<IUserDocument | null> {
    return UserModel.findById(id);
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
      return UserModel.findById(id);
    }

    return UserModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );
  }
  async updateAvatarUrl(id: string, avatarUrl: string): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(
      id,
      { $set: { avatarUrl } },
      { new: true, runValidators: true }
    );
  }

  async addCredentials(id: string, credentials: IUserCredential[]): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(
      id,
      { $push: { credentials: { $each: credentials } } },
      { new: true, runValidators: true }
    );
  }

  async removeCredential(id: string, credentialId: string): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(
      id,
      { $pull: { credentials: { _id: credentialId } } },
      { new: true }
    );
  }
}
