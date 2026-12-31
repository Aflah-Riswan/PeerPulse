import { Prisma } from "@prisma/client";
import type { SkillCategoryEntity } from "../../../domain/entities/skill-category.entity.js";
import { AppError } from "../../../errors/app.error.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import { toCategorySlug } from "../../mappers/skill-category.mapper.js";

export const resolveActiveCategory = async (
  name: string,
  description: string,
  userId: string,
  role: string,
  rejectIfAlreadyActive: boolean,
  skillCategoryRepository: ISkillCategoryRepository
): Promise<SkillCategoryEntity> => {
  const cleanName = name.trim();
  const slug = toCategorySlug(cleanName);

  const existing = await skillCategoryRepository.findByNameOrSlug(cleanName, slug);
  if (existing) {
    if (existing.status === "inactive") {
      throw new AppError("This category is currently disabled by admin", 400);
    }
    if (rejectIfAlreadyActive) {
      throw new AppError("Category already exists", 409);
    }
    return existing;
  }

  try {
    return await skillCategoryRepository.create({
      name: cleanName,
      slug,
      description: description.trim(),
      createdBy: userId,
      createdByRole: role === "admin" ? "admin" : "user",
      status: "active"
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const raced = await skillCategoryRepository.findByNameOrSlug(cleanName, slug);
      if (raced) {
        if (raced.status === "inactive") {
          throw new AppError("This category is currently disabled by admin", 400);
        }
        if (rejectIfAlreadyActive) {
          throw new AppError("Category already exists", 409);
        }
        return raced;
      }
    }
    throw error;
  }
};
