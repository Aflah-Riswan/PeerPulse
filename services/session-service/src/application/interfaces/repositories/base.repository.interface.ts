import type {
  FindManyOptions,
  PaginatedResult,
  SortDirection,
  TransactionContext
} from "../../types/base-repository.types.js";

export interface IBaseRepository<
  TEntity,
  TCreateInput,
  TUpdateInput,
  TFilter = Record<string, unknown>
> {
  create(data: TCreateInput, tx?: TransactionContext): Promise<TEntity>;
  findById(id: string, tx?: TransactionContext): Promise<TEntity | null>;
  findOne(filter: TFilter, tx?: TransactionContext): Promise<TEntity | null>;
  findMany(
    filter?: TFilter,
    options?: FindManyOptions,
    tx?: TransactionContext
  ): Promise<TEntity[]>;
  findPaginated(
    filter: TFilter,
    page: number,
    limit: number,
    sort?: Record<string, SortDirection>,
    tx?: TransactionContext
  ): Promise<PaginatedResult<TEntity>>;
  updateById(id: string, data: TUpdateInput, tx?: TransactionContext): Promise<TEntity | null>;
  deleteById(id: string, tx?: TransactionContext): Promise<TEntity | null>;
  count(filter?: TFilter, tx?: TransactionContext): Promise<number>;
  exists(filter: TFilter, tx?: TransactionContext): Promise<boolean>;
}
