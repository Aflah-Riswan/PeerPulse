import { type Client, errors, type estypes } from "@elastic/elasticsearch";
import type { ISkillListingSearchGateway } from "../../application/interfaces/gateways/skill-listing-search.gateway.interface.js";
import type {
  SearchSkillListingsParams,
  SkillListingSearchResult
} from "../../application/types/skill-listing-search.types.js";
import type { ListingSortOption } from "../../application/types/skill-listing.types.js";
import type { SkillListingEntity } from "../../domain/entities/skill-listing.entity.js";
import {
  SKILL_LISTINGS_INDEX,
  ensureSkillListingsIndex,
  toListingSearchDocument
} from "./elasticsearch.js";

const buildSearchSort = (sortBy: ListingSortOption): estypes.SortCombinations[] => {
  if (sortBy === "oldest") {
    return [{ createdAt: { order: "asc" } }, { _score: { order: "desc" } }];
  }
  if (sortBy === "highest_price") {
    return [{ priceInr: { order: "desc" } }, { _score: { order: "desc" } }];
  }
  if (sortBy === "lowest_price") {
    return [{ priceInr: { order: "asc" } }, { _score: { order: "desc" } }];
  }
  return [{ _score: { order: "desc" } }, { createdAt: { order: "desc" } }];
};

export class SkillListingSearchClient implements ISkillListingSearchGateway {
  private indexReady = false;

  constructor(
    private readonly es: Client,
    private readonly indexName: string = SKILL_LISTINGS_INDEX
  ) {}

  private async ensureIndexReady(): Promise<void> {
    if (this.indexReady) {
      return;
    }
    await ensureSkillListingsIndex(this.es, this.indexName);
    this.indexReady = true;
  }

  async indexListing(listing: SkillListingEntity): Promise<void> {
    await this.ensureIndexReady();
    await this.es.index({
      index: this.indexName,
      id: listing.id,
      document: toListingSearchDocument(listing),
      refresh: true
    });
  }

  async deleteListing(listingId: string): Promise<void> {
    try {
      await this.es.delete({
        index: this.indexName,
        id: listingId,
        refresh: true
      });
    } catch (error) {
      if (error instanceof errors.ResponseError && error.meta.statusCode === 404) {
        return;
      }
      throw error;
    }
  }

  async searchListingIds(params: SearchSkillListingsParams): Promise<SkillListingSearchResult> {
    const cleanSearch = params.search.trim();
    const filters: estypes.QueryDslQueryContainer[] = [{ term: { status: "open" } }];

    if (params.type) {
      filters.push({ term: { type: params.type } });
    }
    if (params.category) {
      filters.push({ term: { categoryLower: params.category.trim().toLowerCase() } });
    }
    if (params.level) {
      filters.push({ term: { level: params.level } });
    }
    if (params.pricingType) {
      filters.push({ term: { pricingType: params.pricingType } });
    }

    const mustNot: estypes.QueryDslQueryContainer[] = params.excludeUserId
      ? [{ term: { userId: params.excludeUserId } }]
      : [];

    const response = await this.es.search({
      index: this.indexName,
      from: (params.page - 1) * params.limit,
      size: params.limit,
      query: {
        bool: {
          should: [
            {
              multi_match: {
                query: cleanSearch,
                type: "bool_prefix",
                boost: 2,
                fields: [
                  "topic^3",
                  "topic._2gram^3",
                  "topic._3gram^3",
                  "skillName^2.5",
                  "skillName._2gram^2.5",
                  "skillName._3gram^2.5",
                  "category^2",
                  "category._2gram^2",
                  "category._3gram^2",
                  "description"
                ]
              }
            },
            {
              multi_match: {
                query: cleanSearch,
                fields: ["topic^3", "skillName^2.5", "category^2", "description"],
                fuzziness: "AUTO",
                prefix_length: 1
              }
            }
          ],
          minimum_should_match: 1,
          filter: filters,
          ...(mustNot.length > 0 ? { must_not: mustNot } : {})
        }
      },
      sort: buildSearchSort(params.sortBy)
    });

    const total =
      typeof response.hits.total === "number"
        ? response.hits.total
        : (response.hits.total?.value ?? 0);

    const listingIds = response.hits.hits
      .map((hit) => hit._id)
      .filter((id): id is string => Boolean(id));

    return { listingIds, total };
  }
}
