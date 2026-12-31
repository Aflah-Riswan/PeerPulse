import { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../application/types/base-repository.types.js";

export const prisma = new PrismaClient();

export const runInTransaction = async <T>(
  work: (tx: TransactionContext) => Promise<T>
): Promise<T> => {
  return prisma.$transaction((tx) => work(tx));
};

export const connectDatabase = async (): Promise<void> => {
  await prisma.$connect();
  console.log("Session-service PostgreSQL connected via Prisma");
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
};
