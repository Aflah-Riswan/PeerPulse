import type { Prisma } from "@prisma/client";
import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type {
  SkillListingStatus,
  SkillListingType
} from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import { toSkillListingDetails } from "../../mappers/skill-listing.mapper.js";
import type { PaginationMeta } from "../../types/base-repository.types.js";
import type { UpdateMyRequestBody } from "../../types/my-learnings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";
import { resolveActiveCategory } from "../categories/skill-category.helper.js";
import {
  addCreatorsToListings,
  removeListingFromSearchSafe,
  syncListingToSearchSafe
} from "./skill-listing-filter.helper.js";

const PERMANENT_LOCKED_STATUSES = new Set(["completed"]);
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const labelForType = (type: SkillListingType): string =>
  type === "learn" ? "learning request" : "teaching offer";

export const getOwnedListing = async (
  listingId: string,
  userId: string,
  listingType: SkillListingType,
  actionName: "edit" | "delete",
  skillListingRepository: ISkillListingRepository,
  sessionRepository?: ISessionRepository
): Promise<SkillListingEntity> => {
  const existing = await skillListingRepository.findById(listingId);
  const label = labelForType(listingType);

  if (!existing || existing.type !== listingType) {
    throw new AppError(`No ${label} found`, 404);
  }
  if (existing.userId !== userId) {
    throw new AppError(`You can only ${actionName} your own ${label}s`, 403);
  }
  if (existing.status === "taken_down") {
    throw new AppError(`This ${label} was taken down by moderation and cannot be changed`, 403);
  }
  if (PERMANENT_LOCKED_STATUSES.has(existing.status)) {
    throw new AppError(`Cannot ${actionName} a ${label} that is already completed`, 400);
  }
  if (existing.status === "matched") {
    const hasActiveSession = sessionRepository
      ? await sessionRepository.exists({
          listingId: existing.id,
          status: { in: ["scheduled", "live"] }
        })
      : true;

    if (hasActiveSession) {
      throw new AppError(
        `Cannot ${actionName} a ${label} while a scheduled or live session is active`,
        400
      );
    }
  }

  return existing;
};

export const getOwnListingsByType = async (
  userId: string,
  listingType: SkillListingType,
  status: SkillListingStatus | undefined,
  page: number,
  limit: number,
  skillListingRepository: ISkillListingRepository,
  userDirectoryGateway: IUserDirectoryGateway
): Promise<{ items: SkillListingDetails[]; pagination: PaginationMeta }> => {
  const filter: Prisma.SkillListingWhereInput = {
    userId,
    type: listingType,
    status: status ?? { in: ["open", "closed", "matched"] }
  };

  const result = await skillListingRepository.findPaginated(filter, page, limit, {
    createdAt: "desc"
  });
  const items = await addCreatorsToListings(result.items, userDirectoryGateway);

  return { items, pagination: result.pagination };
};

export const updateOwnListingByType = async (
  listingType: SkillListingType,
  input: UpdateMyRequestBody & { listingId: string; userId: string },
  skillListingRepository: ISkillListingRepository,
  skillCategoryRepository: ISkillCategoryRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  skillListingSearchGateway?: ISkillListingSearchGateway,
  sessionRepository?: ISessionRepository
): Promise<SkillListingDetails> => {
  const [existing, creator] = await Promise.all([
    getOwnedListing(
      input.listingId,
      input.userId,
      listingType,
      "edit",
      skillListingRepository,
      sessionRepository
    ),
    userDirectoryGateway.getUserById(input.userId)
  ]);

  if (creator.moderationStatus === "suspended" || creator.moderationStatus === "banned") {
    throw new AppError("Your account is currently restricted from editing listings", 403);
  }

  const nextPricingType = input.pricingType ?? existing.pricingType;
  const rawNextPrice = input.priceInr !== undefined ? input.priceInr : existing.priceInr;
  if (nextPricingType === "paid" && rawNextPrice < 1) {
    throw new AppError("Paid listings require a fee of at least 1 INR", 400);
  }

  const nextPreferredDate = input.preferredDate ?? existing.preferredDate;
  const nextDeadlineDate = input.deadlineDate ?? existing.deadlineDate;
  if (
    ISO_DATE_REGEX.test(nextPreferredDate) &&
    ISO_DATE_REGEX.test(nextDeadlineDate) &&
    nextDeadlineDate < nextPreferredDate
  ) {
    throw new AppError("Deadline date cannot be earlier than preferred date", 400);
  }

  let nextCategoryName: string | undefined;
  if (input.category !== undefined) {
    const resolved = await resolveActiveCategory(
      input.category,
      "",
      input.userId,
      creator.role,
      false,
      skillCategoryRepository
    );
    nextCategoryName = resolved.name;
  }

  const nextPriceInr = nextPricingType === "free" ? 0 : Math.round(rawNextPrice * 100) / 100;

  const updated = await skillListingRepository.updateById(existing.id, {
    ...(input.topic !== undefined
      ? { topic: input.topic.trim(), skillName: input.topic.trim() }
      : {}),
    ...(nextCategoryName !== undefined ? { category: nextCategoryName } : {}),
    ...(input.level !== undefined ? { level: input.level } : {}),
    ...(input.description !== undefined ? { description: input.description.trim() } : {}),
    ...(input.pricingType !== undefined || input.priceInr !== undefined
      ? { pricingType: nextPricingType, priceInr: nextPriceInr }
      : {}),
    ...(input.urgency !== undefined ? { urgency: input.urgency.trim() || "Flexible" } : {}),
    ...(input.preferredDate !== undefined ? { preferredDate: input.preferredDate.trim() } : {}),
    ...(input.deadlineDate !== undefined ? { deadlineDate: input.deadlineDate.trim() } : {}),
    ...(input.timeOfDay !== undefined ? { timeOfDay: input.timeOfDay.trim() || "Flexible" } : {}),
    ...(input.targetTime !== undefined ? { targetTime: input.targetTime.trim() } : {}),
    ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
    ...(input.preferredLanguage !== undefined
      ? { preferredLanguage: input.preferredLanguage.trim() }
      : {}),
    ...(input.secondaryLanguage !== undefined
      ? { secondaryLanguage: input.secondaryLanguage.trim() || "None" }
      : {}),
    ...(input.status !== undefined ? { status: input.status } : {})
  });

  if (!updated) {
    throw new AppError("Listing not found", 404);
  }

  await syncListingToSearchSafe(updated, skillListingSearchGateway);

  return toSkillListingDetails(updated, creator);
};

export const deleteOwnListingByType = async (
  listingType: SkillListingType,
  listingId: string,
  userId: string,
  skillListingRepository: ISkillListingRepository,
  skillListingSearchGateway?: ISkillListingSearchGateway,
  sessionRepository?: ISessionRepository
): Promise<{ id: string }> => {
  const existing = await getOwnedListing(
    listingId,
    userId,
    listingType,
    "delete",
    skillListingRepository,
    sessionRepository
  );

  const deleted = await skillListingRepository.deleteById(existing.id);
  if (!deleted) {
    throw new AppError("Listing not found", 404);
  }

  await removeListingFromSearchSafe(deleted.id, skillListingSearchGateway);

  return { id: deleted.id };
};
