import { IUserSearchClient } from "../../infrastructure/elasticsearch/interface/user-search.client.js";
import {
  ModerationHistoryDocument,
  ModerationHistoryModel
} from "../../models/moderationHistory.models.js";
import { IUserDocument, UserModel } from "../../models/user.models.js";
import {
  AdminDashboardRawData,
  AdminUpdateUserInput,
  AdminUserQueryParams,
  ModerationUserUpdate,
  PaginatedAdminUsers,
  PaginationMeta
} from "../../types/admin.user.types.js";
import { ModerationAction, UserModerationStatus } from "../../types/moderation.types.js";
import { CredentialStatus } from "../../types/user.types.js";
import {
  IAdminRepository,
  ReviewCredentialUpdate
} from "../interface/admin.repository.interface.js";
import { QueryFilter } from "mongoose";
export class AdminRepository implements IAdminRepository {
  constructor(private readonly userSearchClient: IUserSearchClient) {}
  private buildPaginationMeta(total: number, page: number, limit: number): PaginationMeta {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };
  }
  async getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsers> {
    const {
      page,
      limit,
      search,
      role,
      status,
      isVerifiedMentor,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = params;
    const trimmedSearch = search?.trim();

    if (trimmedSearch) {
      const { userIds, total } = await this.userSearchClient.searchUserIds({
        ...params,
        search: trimmedSearch
      });
      if (userIds.length === 0) {
        return {
          users: [],
          pagination: this.buildPaginationMeta(total, page, limit)
        };
      }
      const docs = await UserModel.find({ _id: { $in: userIds } });
      const docMap = new Map(docs.map((doc) => [doc._id.toString(), doc]));
      const users = userIds
        .map((id) => docMap.get(id))
        .filter((user): user is NonNullable<typeof user> => user !== undefined);

      return {
        users,
        pagination: this.buildPaginationMeta(total, page, limit)
      };
    }

    const filter: QueryFilter<IUserDocument> = {};
    if (role) {
      filter.roles = role;
    }
    if (status) {
      filter["moderation.status"] = status;
    }
    if (typeof isVerifiedMentor === "boolean") {
      filter.isVerifiedMentor = isVerifiedMentor;
    }
    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === "asc" ? 1 : -1;
    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit),
      UserModel.countDocuments(filter)
    ]);
    return {
      users,
      pagination: this.buildPaginationMeta(total, page, limit)
    };
  }
  async getUserById(userId: string): Promise<IUserDocument | null> {
    return await UserModel.findById(userId);
  }
  async getModerationHistoryByUserId(userId: string): Promise<ModerationHistoryDocument[]> {
    return await ModerationHistoryModel.find({ userId }).sort({ createdAt: -1 });
  }
  async updateUser(userId: string, data: AdminUpdateUserInput): Promise<IUserDocument | null> {
    const updateFields: Record<string, unknown> = {};
    if (data.fullName !== undefined) {
      updateFields.fullName = data.fullName;
    }
    if (data.roles !== undefined) {
      updateFields.roles = data.roles;
    }
    if (data.isProUnlocked !== undefined) {
      updateFields.isProUnlocked = data.isProUnlocked;
    }
    if (data.isVerifiedMentor !== undefined) {
      updateFields.isVerifiedMentor = data.isVerifiedMentor;
    }
    if (data.moderation) {
      if (data.moderation.adminNote !== undefined) {
        updateFields["moderation.adminNote"] = data.moderation.adminNote;
      }
    }
    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      return null;
    }
    await this.userSearchClient.indexUser(updatedUser).catch((err) => {
      console.error("Failed to sync updated user to Elasticsearch:", err);
    });
    return updatedUser;
  }
  async applyModerationAction(
    userId: string,
    moderationUpdate: ModerationUserUpdate,
    historyEntry: { action: ModerationAction; reason: string }
  ): Promise<IUserDocument | null> {
    const setFields: Record<string, unknown> = {};
    if (moderationUpdate.status !== undefined) {
      setFields["moderation.status"] = moderationUpdate.status;
    }
    if (moderationUpdate.suspendedUntil !== undefined) {
      setFields["moderation.suspendedUntil"] = moderationUpdate.suspendedUntil;
    }
    if (moderationUpdate.suspendCreatedAt !== undefined) {
      setFields["moderation.suspendCreatedAt"] = moderationUpdate.suspendCreatedAt;
    }
    const updateQuery: {
      $set?: Record<string, unknown>;
      $inc?: Record<string, unknown>;
    } = {};
    if (Object.keys(setFields).length > 0) {
      updateQuery.$set = setFields;
    }
    if (moderationUpdate.incrementStrikes) {
      updateQuery.$inc = { "moderation.strikesCount": 1 };
    }

    const updatedUser = await UserModel.findByIdAndUpdate(userId, updateQuery, {
      new: true,
      runValidators: true
    });
    if (!updatedUser) {
      return null;
    }

    await ModerationHistoryModel.create({
      userId: updatedUser._id,
      action: historyEntry.action,
      reason: historyEntry.reason
    });

    await this.userSearchClient.indexUser(updatedUser).catch((err) => {
      console.error("Failed to sync updated user to Elasticsearch:", err);
    });

    return updatedUser;
  }
  async getDashboardStats(
    sevenDaysAgo: Date,
    thirtyDaysAgoStart: Date
  ): Promise<AdminDashboardRawData> {
    const [
      totalUsers,
      newUsersThisWeek,
      verifiedMentorsCount,
      suspendedUsersCount,
      bannedUsersCount,
      pendingVerificationsCount,
      pendingVerificationUsers,
      growthRows
    ] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      UserModel.countDocuments({ isVerifiedMentor: true }),
      UserModel.countDocuments({ "moderation.status": UserModerationStatus.SUSPENDED }),
      UserModel.countDocuments({ "moderation.status": UserModerationStatus.BANNED }),
      UserModel.countDocuments({ "credentials.status": CredentialStatus.PENDING }),
      UserModel.find({ "credentials.status": CredentialStatus.PENDING })
        .sort({ updatedAt: -1 })
        .limit(20),
      UserModel.aggregate<{ _id: string; registrations: number; verifiedMentors: number }>([
        { $match: { createdAt: { $gte: thirtyDaysAgoStart } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            registrations: { $sum: 1 },
            verifiedMentors: {
              $sum: { $cond: ["$isVerifiedMentor", 1, 0] }
            }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);
    return {
      totalUsers,
      newUsersThisWeek,
      verifiedMentorsCount,
      suspendedUsersCount,
      bannedUsersCount,
      pendingVerificationsCount,
      pendingVerificationUsers,
      growthRows
    };
  }
  async updateCredentialReview(
    userId: string,
    credentialId: string,
    update: ReviewCredentialUpdate
  ): Promise<IUserDocument | null> {
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: userId, "credentials._id": credentialId },
      {
        $set: {
          "credentials.$.status": update.status,
          "credentials.$.reviewedAt": update.reviewedAt,
          "credentials.$.rejectedAt": update.rejectedAt,
          "credentials.$.rejectionReason": update.rejectionReason,
          isVerifiedMentor: update.isVerifiedMentor
        }
      },
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      return null;
    }

    await this.userSearchClient.indexUser(updatedUser).catch((err) => {
      console.error("Failed to sync credential review update to Elasticsearch:", err);
    });

    return updatedUser;
  }
  async deleteUser(userId: string): Promise<IUserDocument | null> {
    const deletedUser = await UserModel.findByIdAndDelete(userId);
    if (!deletedUser) return null;
    await ModerationHistoryModel.deleteMany({ userId: deletedUser._id });
    await this.userSearchClient.deleteUser(userId).catch((err) => {
      console.error("Failed to remove deleted user from Elasticsearch:", err);
    });
    return deletedUser;
  }
}
