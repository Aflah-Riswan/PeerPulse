import { Client, errors, estypes } from "@elastic/elasticsearch";
import { IUserDocument } from "../../../models/user.models.js";
import { AdminUserQueryParams } from "../../../types/admin.user.types.js";
import { IUserSearchClient, UserSearchResult } from "../interface/user-search.client.js";
import { USER_INDEX } from "../elasticsearch.js";
import { UserModerationStatus } from "../../../types/moderation.types.js"; 

export class UserSearchClient implements IUserSearchClient {
  constructor(private readonly es: Client) {}
  async indexUser(user: IUserDocument): Promise<void> {
    await this.es.index({
      index: USER_INDEX,
      id: user._id.toString(),
      document: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        roles: user.roles,
        status: user.moderation?.status ?? UserModerationStatus.ACTIVE,
        isVerifiedMentor: user.isVerifiedMentor,
        reputationScore: user.reputationScore,
        sessionsCompleted: user.sessionsCompleted,
        averageRating: user.averageRating,
        createdAt: user.createdAt
      }
    });
  }
  async searchUserIds(params: AdminUserQueryParams): Promise<UserSearchResult> {
    const {
      page,
      limit,
      search = "",
      role,
      status,
      isVerifiedMentor,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = params;
    const filters: estypes.QueryDslQueryContainer[] = [];
    if (role) {
      filters.push({ term: { roles: role } });
    }
    if (status) {
      filters.push({ term: { status } });
    }
    if (typeof isVerifiedMentor === "boolean") {
      filters.push({ term: { isVerifiedMentor } });
    }
    const esSortField = sortBy === "fullName" ? "fullName.keyword" : sortBy;
    const response = await this.es.search({
      index: USER_INDEX,
      from: (page - 1) * limit,
      size: limit,
      query: {
        bool: {
          should: [
            {
              multi_match: {
                query: search.trim(),
                type: "bool_prefix",
                fields: [
                  "fullName",
                  "fullName._2gram",
                  "fullName._3gram",
                  "email",
                  "email._2gram",
                  "email._3gram"
                ]
              }
            },
            {
              multi_match: {
                query: search.trim(),
                fields: ["fullName^2", "email"],
                fuzziness: "AUTO"
              }
            }
          ],
          minimum_should_match: 1,
          filter: filters
        }
      },
      sort: [{ [esSortField]: { order: sortOrder } }]
    });
    const total =
      typeof response.hits.total === "number"
        ? response.hits.total
        : (response.hits.total?.value ?? 0);
    const userIds = response.hits.hits
      .map((hit) => hit._id)
      .filter((id): id is string => Boolean(id));
    return { userIds, total };
  }
  async deleteUser(userId: string): Promise<void> {
    try {
      await this.es.delete({ index: USER_INDEX, id: userId });
    } catch (error) {
      if (error instanceof errors.ResponseError && error.meta.statusCode === 404) {
        return;
      }
      throw error;
    }
  }
}
