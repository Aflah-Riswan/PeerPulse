import type { Prisma, Session } from "@prisma/client";
import type { ISessionRepository } from "../../application/interfaces/repositories/session.repository.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import type { SessionEntity } from "../../domain/entities/session.entity.js";
import type { AssignedAiTopic, SessionStatus } from "../../domain/types/session-domain.types.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";
import { BaseRepository } from "./base.repository.js";

export class SessionRepository
  extends BaseRepository<
    SessionEntity,
    Session,
    Prisma.SessionUncheckedCreateInput,
    Prisma.SessionUncheckedUpdateInput,
    Prisma.SessionWhereInput
  >
  implements ISessionRepository
{
  async findStudentSessionsByStatus(
    studentId: string,
    status: SessionStatus,
    tx?: TransactionContext
  ): Promise<SessionEntity[]> {
    return this.findMany({ studentId, status }, { sort: { createdAt: "desc" } }, tx);
  }

  async findMentorSessionsByStatus(
    mentorId: string,
    status: SessionStatus,
    tx?: TransactionContext
  ): Promise<SessionEntity[]> {
    return this.findMany({ mentorId, status }, { sort: { createdAt: "desc" } }, tx);
  }

  protected getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<
    Session,
    Prisma.SessionUncheckedCreateInput,
    Prisma.SessionUncheckedUpdateInput,
    Prisma.SessionWhereInput
  > {
    return db.session;
  }

  protected toEntity(row: Session): SessionEntity {
    return {
      id: row.id,
      studentId: row.studentId,
      mentorId: row.mentorId,
      listingId: row.listingId,
      recordingUrl: row.recordingUrl,
      topic: row.topic,
      category: row.category,
      studentNote: row.studentNote,
      scheduledDate: row.scheduledDate,
      timeSlot: row.timeSlot,
      startTime: row.startTime,
      endTime: row.endTime,
      newScheduledDate: row.newScheduledDate,
      newTimeSlot: row.newTimeSlot,
      newStartTime: row.newStartTime,
      newEndTime: row.newEndTime,
      durationMinutes: row.durationMinutes,
      pricingType: row.pricingType,
      feeAmountInr: Number(row.feeAmountInr),
      escrowStatus: row.escrowStatus,
      status: row.status,
      liveRoomId: row.liveRoomId,
      actualStartedAt: row.actualStartedAt,
      actualEndedAt: row.actualEndedAt,
      rejectionReason: row.rejectionReason,
      sessionNotes: row.sessionNotes,
      assignedAiTopics: Array.isArray(row.assignedAiTopics)
        ? (row.assignedAiTopics as unknown as AssignedAiTopic[])
        : [],
      hasReviewed: row.hasReviewed,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
}
