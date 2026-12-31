import type { Prisma } from "@prisma/client";
import type { ITransactionManager } from "../../application/interfaces/gateways/transaction-manager.gateway.interface.js";
import type { TransactionContext } from "../../application/types/base-repository.types.js";
import { prisma } from "./prisma.js";

export class PrismaTransactionManager implements ITransactionManager {
  async runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => work(tx));
  }
}
