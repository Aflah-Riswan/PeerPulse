import type { CategoryStatus } from "../../domain/types/session-domain.types.js";

export interface SkillCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdBy: string;
  createdByRole: string;
  status: CategoryStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetSkillCategoriesInput {
  includeInactive: boolean;
}

export interface CreateSkillCategoryBody {
  name: string;
  description: string;
}

export interface CreateSkillCategoryInput extends CreateSkillCategoryBody {
  userId: string;
  role: string;
}

export interface UpdateSkillCategoryBody {
  name?: string;
  description?: string;
  status?: CategoryStatus;
}

export interface UpdateSkillCategoryInput extends UpdateSkillCategoryBody {
  categoryId: string;
}

export interface DeleteSkillCategoryResult {
  id: string;
}
