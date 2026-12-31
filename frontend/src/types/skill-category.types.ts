export type CategoryStatus = "active" | "inactive";

export interface SkillCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdBy: string;
  createdByRole: string;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSkillCategoryPayload {
  name: string;
  description?: string;
}

export interface UpdateSkillCategoryPayload {
  name?: string;
  description?: string;
  status?: CategoryStatus;
}
