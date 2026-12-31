import type { TransactionContext } from "../../types/base-repository.types.js";

export interface ITransactionManager {
  runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>;
}
