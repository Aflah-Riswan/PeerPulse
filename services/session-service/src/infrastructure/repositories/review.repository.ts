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
  async findBySessionIds(sessionIds: string[], tx?: TransactionContext): Promise<ReviewEntity[]> {
    const validIds = sessionIds.filter((id) => this.isValidUuid(id));
    if (validIds.length === 0) return [];
    return this.findMany({ sessionId: { in: validIds } }, undefined, tx);
  }

  async findByStudentWithMinRating(
    studentId: string,
    minRating: number,
    tx?: TransactionContext
  ): Promise<ReviewEntity[]> {
    return this.findMany(
      { studentId, rating: { gte: minRating } },
      { sort: { rating: "desc" } },
      tx
    );
  }

  async findByMentorId(mentorId: string, tx?: TransactionContext): Promise<ReviewEntity[]> {
    return this.findMany({ mentorId }, { sort: { createdAt: "desc" } }, tx);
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
