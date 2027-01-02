import type { Dispute, Prisma } from "@prisma/client";
import type { IDisputeRepository } from "../../application/interfaces/repositories/dispute.repository.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import type { DisputeEntity } from "../../domain/entities/dispute.entity.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";
import { BaseRepository } from "./base.repository.js";

export class DisputeRepository
  extends BaseRepository<
    DisputeEntity,
    Dispute,
    Prisma.DisputeUncheckedCreateInput,
    Prisma.DisputeUncheckedUpdateInput,
    Prisma.DisputeWhereInput
  >
  implements IDisputeRepository
{
  async findBySessionIdAndComplainant(
    sessionId: string,
    complainedBy: string,
    tx?: TransactionContext
  ): Promise<DisputeEntity | null> {
    if (!this.isValidUuid(sessionId)) return null;
    const rows = await this.findMany({ sessionId, complainedBy }, undefined, tx);
    return rows[0] ?? null;
  }

  protected getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<
    Dispute,
    Prisma.DisputeUncheckedCreateInput,
    Prisma.DisputeUncheckedUpdateInput,
    Prisma.DisputeWhereInput
  > {
    return db.dispute;
  }

  protected toEntity(row: Dispute): DisputeEntity {
    return {
      id: row.id,
      sessionId: row.sessionId,
      complainedBy: row.complainedBy,
      accusedId: row.accusedId,
      disputedAmountInr: Number(row.disputedAmountInr),
      reason: row.reason,
      complaintDescription: row.complaintDescription,
      status: row.status,
      resolution: row.resolution,
      adminRulingNotes: row.adminRulingNotes,
      resolvedBy: row.resolvedBy,
      createdAt: row.createdAt,
      resolvedAt: row.resolvedAt
    };
  }
}
