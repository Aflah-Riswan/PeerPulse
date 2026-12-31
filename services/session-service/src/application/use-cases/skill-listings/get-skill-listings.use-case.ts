import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetSkillListingsUseCase } from "../../interfaces/use-cases/get-skill-listings.use-case.interface.js";
import type {
  GetSkillListingsInput,
  SkillListingListResult,
  SkillListingTabCounts
} from "../../types/skill-listing.types.js";
import {
  addCreatorsToListings,
  buildListingFilter,
  buildPaginationMeta,
  getListingSort
} from "./skill-listing-filter.helper.js";

export class GetSkillListingsUseCase implements IGetSkillListingsUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: GetSkillListingsInput): Promise<SkillListingListResult> {
    const cleanSearch = input.search?.trim();

    if (cleanSearch && this.skillListingSearchGateway) {
      try {
        return await this.searchWithElasticsearch(cleanSearch, input);
      } catch (error) {
        console.warn("Elasticsearch skill listing search failed, falling back to DB:", error);
      }
    }

    const filter = buildListingFilter(input);
    const sort = getListingSort(input.sortBy);

    const [pageResult, counts] = await Promise.all([
      this.skillListingRepository.findPaginated(filter, input.page, input.limit, sort),
      this.getTabCounts(input.excludeUserId)
    ]);

    const items = await addCreatorsToListings(pageResult.items, this.userDirectoryGateway);

    return {
      items,
      pagination: pageResult.pagination,
      counts
    };
  }

  private async searchWithElasticsearch(
    cleanSearch: string,
    input: GetSkillListingsInput
  ): Promise<SkillListingListResult> {
    if (!this.skillListingSearchGateway) {
      throw new Error("Search gateway is not configured");
    }

    const [searchResult, counts] = await Promise.all([
      this.skillListingSearchGateway.searchListingIds({
        search: cleanSearch,
        type: input.type,
        category: input.category,
        level: input.level,
        pricingType: input.pricingType,
        excludeUserId: input.excludeUserId,
        page: input.page,
        limit: input.limit,
        sortBy: input.sortBy
      }),
      this.getTabCounts(input.excludeUserId)
    ]);

    const pagination = buildPaginationMeta(input.page, input.limit, searchResult.total);
    if (searchResult.listingIds.length === 0) {
      return { items: [], pagination, counts };
    }

    const matchedListings = await this.skillListingRepository.findMany({
      id: { in: searchResult.listingIds },
      status: "open",
      ...(input.excludeUserId ? { userId: { not: input.excludeUserId } } : {})
    });
    const listingById = new Map<string, SkillListingEntity>(
      matchedListings.map((listing) => [listing.id, listing])
    );
    const orderedListings = searchResult.listingIds
      .map((id) => listingById.get(id))
      .filter((listing): listing is SkillListingEntity => Boolean(listing));

    const items = await addCreatorsToListings(orderedListings, this.userDirectoryGateway);

    return { items, pagination, counts };
  }

  private async getTabCounts(excludeUserId?: string): Promise<SkillListingTabCounts> {
    const ownerFilter = excludeUserId ? { userId: { not: excludeUserId } } : {};
    const [learnCount, teachCount] = await Promise.all([
      this.skillListingRepository.count({ type: "learn", status: "open", ...ownerFilter }),
      this.skillListingRepository.count({ type: "teach", status: "open", ...ownerFilter })
    ]);

    return { learnCount, teachCount };
  }
}
