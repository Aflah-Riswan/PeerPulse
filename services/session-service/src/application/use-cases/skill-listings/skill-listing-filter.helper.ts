import type { Prisma } from "@prisma/client";
import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { toListingWithCreator } from "../../mappers/skill-listing.mapper.js";
import type { PaginationMeta, SortDirection } from "../../types/base-repository.types.js";
import type {
  GetSkillListingsInput,
  ListingSortOption,
  SkillListingDetails
} from "../../types/skill-listing.types.js";
import type { UserProfileSummary } from "../../types/user-directory.types.js";

const LISTING_SORT_MAP: Record<ListingSortOption, Record<string, SortDirection>> = {
  recent: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  highest_price: { priceInr: "desc" },
  lowest_price: { priceInr: "asc" }
};

export const buildListingFilter = (input: GetSkillListingsInput): Prisma.SkillListingWhereInput => {
  const filter: Prisma.SkillListingWhereInput = {
    status: "open"
  };

  if (input.type) {
    filter.type = input.type;
  }

  if (input.category) {
    filter.category = { equals: input.category, mode: "insensitive" };
  }

  if (input.level) {
    filter.level = input.level;
  }

  if (input.pricingType) {
    filter.pricingType = input.pricingType;
  }

  if (input.excludeUserId) {
    filter.userId = { not: input.excludeUserId };
  }

  if (input.search) {
    filter.OR = [
      { topic: { contains: input.search, mode: "insensitive" } },
      { skillName: { contains: input.search, mode: "insensitive" } },
      { category: { contains: input.search, mode: "insensitive" } },
      { description: { contains: input.search, mode: "insensitive" } }
    ];
  }

  return filter;
};

export const getListingSort = (sortBy: ListingSortOption): Record<string, SortDirection> =>
  LISTING_SORT_MAP[sortBy] ?? LISTING_SORT_MAP.recent;

export const addCreatorsToListings = async (
  listings: SkillListingEntity[],
  userDirectoryGateway: IUserDirectoryGateway
): Promise<SkillListingDetails[]> => {
  if (listings.length === 0) {
    return [];
  }

  const uniqueUserIds = Array.from(new Set(listings.map((item) => item.userId)));
  const creators = await userDirectoryGateway.getUsersBatch(uniqueUserIds);
  const creatorById = new Map<string, UserProfileSummary>(
    creators.map((creator) => [creator.id, creator])
  );

  return listings.map((listing) => toListingWithCreator(listing, creatorById));
};

export const buildPaginationMeta = (page: number, limit: number, total: number): PaginationMeta => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};

export const syncListingToSearchSafe = async (
  listing: SkillListingEntity,
  searchGateway?: ISkillListingSearchGateway
): Promise<void> => {
  if (!searchGateway) {
    return;
  }
  try {
    await searchGateway.indexListing(listing);
  } catch (error) {
    console.warn("Failed to sync skill listing to Elasticsearch:", error);
  }
};

export const removeListingFromSearchSafe = async (
  listingId: string,
  searchGateway?: ISkillListingSearchGateway
): Promise<void> => {
  if (!searchGateway) {
    return;
  }
  try {
    await searchGateway.deleteListing(listingId);
  } catch (error) {
    console.warn("Failed to remove skill listing from Elasticsearch:", error);
  }
};
