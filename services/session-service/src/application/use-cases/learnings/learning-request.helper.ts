import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";

const LOCKED_STATUSES = new Set(["matched", "completed"]);

export const getOwnedLearningRequest = async (
  listingId: string,
  userId: string,
  actionName: "edit" | "delete",
  skillListingRepository: ISkillListingRepository
): Promise<SkillListingEntity> => {
  const existing = await skillListingRepository.findById(listingId);
  if (!existing || existing.type !== "learn") {
    throw new AppError("Learning request not found", 404);
  }

  if (existing.userId !== userId) {
    throw new AppError(`You can only ${actionName} your own learning requests`, 403);
  }

  if (existing.status === "taken_down") {
    throw new AppError("This request was taken down by moderation and cannot be changed", 403);
  }

  if (LOCKED_STATUSES.has(existing.status)) {
    throw new AppError(`Cannot ${actionName} a request that is already matched or completed`, 400);
  }

  return existing;
};
