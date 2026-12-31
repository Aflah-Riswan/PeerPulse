import type { Prisma, SkillListing } from "@prisma/client";
import type { ISkillListingRepository } from "../../application/interfaces/repositories/skill-listing.repository.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import type { SkillListingEntity } from "../../domain/entities/skill-listing.entity.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";
import { BaseRepository } from "./base.repository.js";

export class SkillListingRepository
  extends BaseRepository<
    SkillListingEntity,
    SkillListing,
    Prisma.SkillListingUncheckedCreateInput,
    Prisma.SkillListingUncheckedUpdateInput,
    Prisma.SkillListingWhereInput
  >
  implements ISkillListingRepository
{
  async findByUserId(userId: string, tx?: TransactionContext): Promise<SkillListingEntity[]> {
    return this.findMany({ userId }, { sort: { createdAt: "desc" } }, tx);
  }

  protected getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<
    SkillListing,
    Prisma.SkillListingUncheckedCreateInput,
    Prisma.SkillListingUncheckedUpdateInput,
    Prisma.SkillListingWhereInput
  > {
    return db.skillListing;
  }

  protected toEntity(row: SkillListing): SkillListingEntity {
    return {
      id: row.id,
      userId: row.userId,
      type: row.type,
      topic: row.topic,
      category: row.category,
      skillName: row.skillName,
      level: row.level,
      description: row.description,
      pricingType: row.pricingType,
      priceInr: Number(row.priceInr),
      urgency: row.urgency,
      preferredDate: row.preferredDate,
      deadlineDate: row.deadlineDate,
      timeOfDay: row.timeOfDay,
      targetTime: row.targetTime,
      durationMinutes: row.durationMinutes,
      preferredLanguage: row.preferredLanguage,
      secondaryLanguage: row.secondaryLanguage,
      status: row.status,
      takenDownReason: row.takenDownReason,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
}
