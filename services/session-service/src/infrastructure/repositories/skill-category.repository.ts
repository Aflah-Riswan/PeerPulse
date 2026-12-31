import type { Prisma, SkillCategory } from "@prisma/client";
import type { ISkillCategoryRepository } from "../../application/interfaces/repositories/skill-category.repository.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import type { SkillCategoryEntity } from "../../domain/entities/skill-category.entity.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";
import { BaseRepository } from "./base.repository.js";

export class SkillCategoryRepository
  extends BaseRepository<
    SkillCategoryEntity,
    SkillCategory,
    Prisma.SkillCategoryUncheckedCreateInput,
    Prisma.SkillCategoryUncheckedUpdateInput,
    Prisma.SkillCategoryWhereInput
  >
  implements ISkillCategoryRepository
{
  async findByNameOrSlug(
    name: string,
    slug: string,
    tx?: TransactionContext
  ): Promise<SkillCategoryEntity | null> {
    return this.findOne(
      {
        OR: [{ name: { equals: name.trim(), mode: "insensitive" } }, { slug }]
      },
      tx
    );
  }

  protected getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<
    SkillCategory,
    Prisma.SkillCategoryUncheckedCreateInput,
    Prisma.SkillCategoryUncheckedUpdateInput,
    Prisma.SkillCategoryWhereInput
  > {
    return db.skillCategory;
  }

  protected toEntity(row: SkillCategory): SkillCategoryEntity {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      createdBy: row.createdBy,
      createdByRole: row.createdByRole,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
}
