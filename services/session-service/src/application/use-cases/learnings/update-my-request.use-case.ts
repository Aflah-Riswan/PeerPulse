import { AppError } from "../../../errors/app.error.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IUpdateMyRequestUseCase } from "../../interfaces/use-cases/update-my-request.use-case.interface.js";
import { toSkillListingDetails } from "../../mappers/skill-listing.mapper.js";
import type { UpdateMyRequestInput } from "../../types/my-learnings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";
import { resolveActiveCategory } from "../categories/skill-category.helper.js";
import { getOwnedLearningRequest } from "./learning-request.helper.js";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export class UpdateMyRequestUseCase implements IUpdateMyRequestUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillCategoryRepository: ISkillCategoryRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(input: UpdateMyRequestInput): Promise<SkillListingDetails> {
    const [existing, creator] = await Promise.all([
      getOwnedLearningRequest(input.listingId, input.userId, "edit", this.skillListingRepository),
      this.userDirectoryGateway.getUserById(input.userId)
    ]);

    if (creator.moderationStatus === "suspended" || creator.moderationStatus === "banned") {
      throw new AppError("Your account is currently restricted from editing requests", 403);
    }

    const nextPricingType = input.pricingType ?? existing.pricingType;
    const rawNextPrice = input.priceInr !== undefined ? input.priceInr : existing.priceInr;
    if (nextPricingType === "paid" && rawNextPrice < 1) {
      throw new AppError("Paid requests require a fee of at least 1 INR", 400);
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
        this.skillCategoryRepository
      );
      nextCategoryName = resolved.name;
    }

    const nextPriceInr = nextPricingType === "free" ? 0 : Math.round(rawNextPrice * 100) / 100;

    const updated = await this.skillListingRepository.updateById(existing.id, {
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
      throw new AppError("Learning request not found", 404);
    }

    return toSkillListingDetails(updated, creator);
  }
}
