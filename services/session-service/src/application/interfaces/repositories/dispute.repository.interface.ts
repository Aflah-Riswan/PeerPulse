import type { Prisma } from "@prisma/client";
import type { DisputeEntity } from "../../../domain/entities/dispute.entity.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface IDisputeRepository extends IBaseRepository<
  DisputeEntity,
  Prisma.DisputeUncheckedCreateInput,
  Prisma.DisputeUncheckedUpdateInput,
  Prisma.DisputeWhereInput
> {
  findBySessionId(sessionId: string, tx?: TransactionContext): Promise<DisputeEntity[]>;
}
