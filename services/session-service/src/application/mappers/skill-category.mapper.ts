import type { SkillCategoryEntity } from "../../domain/entities/skill-category.entity.js";
import type { SkillCategoryItem } from "../types/skill-category.types.js";

export const toCategorySlug = (name: string): string => {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned || encodeURIComponent(name.trim().toLowerCase());
};

export const toSkillCategoryItem = (category: SkillCategoryEntity): SkillCategoryItem => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  description: category.description,
  createdBy: category.createdBy,
  createdByRole: category.createdByRole,
  status: category.status,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt
});
