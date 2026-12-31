import { Client } from "@elastic/elasticsearch";
import type { ISkillListingRepository } from "../../application/interfaces/repositories/skill-listing.repository.interface.js";
import type { SkillListingSearchDocument } from "../../application/types/skill-listing-search.types.js";
import type { SkillListingEntity } from "../../domain/entities/skill-listing.entity.js";
import { env } from "../config/env.js";

export const SKILL_LISTINGS_INDEX = "skill_listings";

export const esClient = new Client({
  node: env.ELASTICSEARCH_URL
});

export const toListingSearchDocument = (
  listing: SkillListingEntity
): SkillListingSearchDocument => ({
  id: listing.id,
  userId: listing.userId,
  type: listing.type,
  topic: listing.topic,
  category: listing.category,
  categoryLower: listing.category.trim().toLowerCase(),
  skillName: listing.skillName,
  level: listing.level,
  description: listing.description,
  pricingType: listing.pricingType,
  priceInr: listing.priceInr,
  preferredLanguage: listing.preferredLanguage,
  status: listing.status,
  createdAt: listing.createdAt
});

export const ensureSkillListingsIndex = async (
  client: Client = esClient,
  indexName: string = SKILL_LISTINGS_INDEX
): Promise<void> => {
  const exists = await client.indices.exists({ index: indexName });
  if (exists) {
    return;
  }

  await client.indices.create({
    index: indexName,
    mappings: {
      properties: {
        id: { type: "keyword" },
        userId: { type: "keyword" },
        type: { type: "keyword" },
        topic: {
          type: "search_as_you_type",
          fields: {
            keyword: { type: "keyword" }
          }
        },
        skillName: {
          type: "search_as_you_type",
          fields: {
            keyword: { type: "keyword" }
          }
        },
        category: {
          type: "search_as_you_type",
          fields: {
            keyword: { type: "keyword" }
          }
        },
        categoryLower: { type: "keyword" },
        level: { type: "keyword" },
        description: { type: "text" },
        pricingType: { type: "keyword" },
        priceInr: { type: "double" },
        preferredLanguage: { type: "keyword" },
        status: { type: "keyword" },
        createdAt: { type: "date" }
      }
    }
  });
};

export const syncExistingListingsToSearchIndex = async (
  skillListingRepository: ISkillListingRepository,
  client: Client = esClient,
  indexName: string = SKILL_LISTINGS_INDEX
): Promise<void> => {
  const { count } = await client.count({ index: indexName });
  if (count > 0) {
    return;
  }

  const listings = await skillListingRepository.findMany({});
  if (listings.length === 0) {
    return;
  }

  const operations = listings.flatMap((listing) => [
    { index: { _index: indexName, _id: listing.id } },
    toListingSearchDocument(listing)
  ]);

  await client.bulk({ refresh: true, operations });
};
