import type { SkillListingType } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import { toSkillListingDetails } from "../../mappers/skill-listing.mapper.js";
import type {
  CreateSkillListingInput,
  SkillListingDetails
} from "../../types/skill-listing.types.js";
import { resolveActiveCategory } from "../categories/skill-category.helper.js";
import { syncListingToSearchSafe } from "./skill-listing-filter.helper.js";

const RESTRICTED_MODERATION_STATUSES = new Set(["suspended", "banned"]);

export const createSkillListingWithCreator = async (
  listingType: SkillListingType,
  input: CreateSkillListingInput,
  skillListingRepository: ISkillListingRepository,
  skillCategoryRepository: ISkillCategoryRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  skillListingSearchGateway?: ISkillListingSearchGateway
): Promise<SkillListingDetails> => {
  const creator = await userDirectoryGateway.getUserById(input.userId);

  if (RESTRICTED_MODERATION_STATUSES.has(creator.moderationStatus)) {
    throw new AppError("Your account is currently restricted from posting skill listings", 403);
  }

  if (input.pricingType === "paid" && input.priceInr < 1) {
    throw new AppError("Paid listings require a fee of at least 1 INR", 400);
  }

  const category = await resolveActiveCategory(
    input.category,
    "",
    input.userId,
    creator.role,
    false,
    skillCategoryRepository
  );

  const normalizedPriceInr =
    input.pricingType === "free" ? 0 : Math.round(input.priceInr * 100) / 100;
  const normalizedSkillName = input.skillName.trim() || input.topic.trim();

  const createdListing = await skillListingRepository.create({
    userId: input.userId,
    type: listingType,
    topic: input.topic.trim(),
    category: category.name,
    skillName: normalizedSkillName,
    level: input.level,
    description: input.description.trim(),
    pricingType: input.pricingType,
    priceInr: normalizedPriceInr,
    urgency: input.urgency.trim() || "Flexible",
    preferredDate: input.preferredDate.trim(),
    deadlineDate: input.deadlineDate.trim(),
    timeOfDay: input.timeOfDay.trim() || "Flexible",
    targetTime: input.targetTime.trim(),
    durationMinutes: input.durationMinutes,
    preferredLanguage: input.preferredLanguage.trim() || creator.preferredLanguage || "English",
    secondaryLanguage: input.secondaryLanguage.trim() || "None"
  });

  await syncListingToSearchSafe(createdListing, skillListingSearchGateway);

  return toSkillListingDetails(createdListing, creator);
};
