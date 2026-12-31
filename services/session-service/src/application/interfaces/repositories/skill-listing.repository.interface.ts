import type { Prisma } from "@prisma/client";
import type { SkillListingEntity } from "../../../domain/entities/skill-listing.entity.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface ISkillListingRepository extends IBaseRepository<
  SkillListingEntity,
  Prisma.SkillListingUncheckedCreateInput,
  Prisma.SkillListingUncheckedUpdateInput,
  Prisma.SkillListingWhereInput
> {
  findByUserId(userId: string, tx?: TransactionContext): Promise<SkillListingEntity[]>;
}
