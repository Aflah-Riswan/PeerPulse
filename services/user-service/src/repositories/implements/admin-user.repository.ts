import { IUserSearchClient } from "../../infrastructure/elasticsearch/interface/user-search.client.js";
import { IUserDocument, UserModel } from "../../models/user.models.js";
import {
  AdminUserQueryParams,
  PaginatedAdminUsers,
  PaginationMeta
} from "../../types/admin.user.types.js";
import { IAdminRepository } from "../interface/admin.repository.interface.js";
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
}
