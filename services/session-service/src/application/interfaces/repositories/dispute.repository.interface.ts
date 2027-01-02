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
  findBySessionIdAndComplainant(
    sessionId: string,
    complainedBy: string,
    tx?: TransactionContext
  ): Promise<DisputeEntity | null>;
}
