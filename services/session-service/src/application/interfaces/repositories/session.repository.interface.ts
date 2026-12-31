import type { Prisma } from "@prisma/client";
import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type { SessionStatus } from "../../../domain/types/session-domain.types.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface ISessionRepository extends IBaseRepository<
  SessionEntity,
  Prisma.SessionUncheckedCreateInput,
  Prisma.SessionUncheckedUpdateInput,
  Prisma.SessionWhereInput
> {
  findStudentSessionsByStatus(
    studentId: string,
    status: SessionStatus,
    tx?: TransactionContext
  ): Promise<SessionEntity[]>;
  findMentorSessionsByStatus(
    mentorId: string,
    status: SessionStatus,
    tx?: TransactionContext
  ): Promise<SessionEntity[]>;
  findConflictingSessions(
    userIds: string[],
    scheduledDate: string,
    startTime: string,
    endTime: string,
    excludeSessionId?: string,
    tx?: TransactionContext
  ): Promise<SessionEntity[]>;
}
