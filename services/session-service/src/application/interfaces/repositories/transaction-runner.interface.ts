import type { TransactionContext } from "../../types/base-repository.types.js";

export interface ITransactionRunner {
  run<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>;
}
