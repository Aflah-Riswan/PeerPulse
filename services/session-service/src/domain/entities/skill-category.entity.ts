import type { CategoryStatus } from "../types/session-domain.types.js";

export interface SkillCategoryEntity {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdBy: string;
  createdByRole: string;
  status: CategoryStatus;
  createdAt: DateTimeLike;
  updatedAt: DateTimeLike;
}

type DateTimeLike = Date;
