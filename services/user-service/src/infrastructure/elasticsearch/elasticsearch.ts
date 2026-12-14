import { Client } from "@elastic/elasticsearch";
import { env } from "../../config/env.js";
import { UserModel } from "../../models/user.models.js";
import { UserModerationStatus } from "../../types/moderation.types.js";

export const USER_INDEX = "users";

export const esClient = new Client({
  node: env.ELASTICSEARCH_URL
});
export const ensureUserSearchIndex = async (): Promise<void> => {
  const exists = await esClient.indices.exists({ index: USER_INDEX });
  if (exists) return;
  await esClient.indices.create({
    index: USER_INDEX,
    mappings: {
      properties: {
        id: { type: "keyword" },
        fullName: {
          type: "search_as_you_type",
          fields: {
            keyword: { type: "keyword" }
          }
        },
        email: {
          type: "search_as_you_type",
          fields: {
            keyword: { type: "keyword" }
          }
        },
        roles: { type: "keyword" },
        status: { type: "keyword" },
        isVerifiedMentor: { type: "boolean" },
        reputationScore: { type: "double" },
        sessionsCompleted: { type: "integer" },
        averageRating: { type: "double" },
        createdAt: { type: "date" }
      }
    }
  });
};

export const syncExistingUsersToSearchIndex = async (): Promise<void> => {
  const { count } = await esClient.count({ index: USER_INDEX });
  if (count > 0) return;
  const users = await UserModel.find();
  if (users.length === 0) return;
  const operations = users.flatMap((user) => [
    { index: { _index: USER_INDEX, _id: user._id.toString() } },
    {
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
  ]);
  await esClient.bulk({ refresh: true, operations });
};
