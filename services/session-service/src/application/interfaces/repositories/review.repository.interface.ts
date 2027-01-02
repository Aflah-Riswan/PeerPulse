import type { Prisma } from "@prisma/client";
import type { ReviewEntity } from "../../../domain/entities/review.entity.js";
import type { SessionInitiator } from "../../../domain/types/session-domain.types.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface IReviewRepository extends IBaseRepository<
  ReviewEntity,
  Prisma.ReviewUncheckedCreateInput,
  Prisma.ReviewUncheckedUpdateInput,
  Prisma.ReviewWhereInput
> {
  findBySessionIds(
    sessionIds: string[],
    reviewerRole?: SessionInitiator,
    tx?: TransactionContext
  ): Promise<ReviewEntity[]>;
  findByStudentWithMinRating(
    studentId: string,
    minRating: number,
    tx?: TransactionContext
  ): Promise<ReviewEntity[]>;
  findByMentorId(mentorId: string, tx?: TransactionContext): Promise<ReviewEntity[]>;
}
