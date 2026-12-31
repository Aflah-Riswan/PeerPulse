import type { Prisma } from "@prisma/client";
import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type { TransactionContext } from "../../types/base-repository.types.js";
import type { IBaseRepository } from "./base.repository.interface.js";

export interface ISessionRepository extends IBaseRepository<
  SessionEntity,
  Prisma.SessionUncheckedCreateInput,
  Prisma.SessionUncheckedUpdateInput,
  Prisma.SessionWhereInput
> {
  findByLiveRoomId(liveRoomId: string, tx?: TransactionContext): Promise<SessionEntity | null>;
}
