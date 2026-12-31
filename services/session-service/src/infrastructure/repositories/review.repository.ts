import type { Prisma, Review } from "@prisma/client";
import type { IReviewRepository } from "../../application/interfaces/repositories/review.repository.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import type { ReviewEntity } from "../../domain/entities/review.entity.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";
import { BaseRepository } from "./base.repository.js";

export class ReviewRepository
  extends BaseRepository<
    ReviewEntity,
    Review,
    Prisma.ReviewUncheckedCreateInput,
    Prisma.ReviewUncheckedUpdateInput,
    Prisma.ReviewWhereInput
  >
  implements IReviewRepository
{
  async findBySessionId(sessionId: string, tx?: TransactionContext): Promise<ReviewEntity | null> {
    if (!this.isValidUuid(sessionId)) return null;
    return this.findOne({ sessionId }, tx);
  }

  protected getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<
    Review,
    Prisma.ReviewUncheckedCreateInput,
    Prisma.ReviewUncheckedUpdateInput,
    Prisma.ReviewWhereInput
  > {
    return db.review;
  }

  protected toEntity(row: Review): ReviewEntity {
    return {
      id: row.id,
      sessionId: row.sessionId,
      mentorId: row.mentorId,
      studentId: row.studentId,
      topic: row.topic,
      rating: row.rating,
      compliments: row.compliments,
      comment: row.comment,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
}
