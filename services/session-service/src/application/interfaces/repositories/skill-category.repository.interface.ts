import type { Prisma } from "@prisma/client";
import type { SkillCategoryEntity } from "../../../domain/entities/skill-category.entity.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface ISkillCategoryRepository extends IBaseRepository<
  SkillCategoryEntity,
  Prisma.SkillCategoryUncheckedCreateInput,
  Prisma.SkillCategoryUncheckedUpdateInput,
  Prisma.SkillCategoryWhereInput
> {
  findByNameOrSlug(
    name: string,
    slug: string,
    tx?: TransactionContext
  ): Promise<SkillCategoryEntity | null>;
}
