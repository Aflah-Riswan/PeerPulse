import type { Document, QueryFilter, QueryOptions, UpdateQuery } from "mongoose";
import type {
  FindManyOptions,
  PaginatedResult,
  SortDirection
} from "../../types/base.repository.types.js";

export interface IBaseRepository<T extends Document, TCreate = Partial<T>> {
  create(data: TCreate): Promise<T>;
  findById(id: string, select?: string): Promise<T | null>;
  findOne(filter: QueryFilter<T>, select?: string): Promise<T | null>;
  findMany(filter?: QueryFilter<T>, options?: FindManyOptions): Promise<T[]>;
  findByIds(ids: string[]): Promise<T[]>;
  findPaginated(
    filter: QueryFilter<T>,
    page: number,
    limit: number,
    sort?: Record<string, SortDirection>
  ): Promise<PaginatedResult<T>>;
  updateById(id: string, update: UpdateQuery<T>, options?: QueryOptions<T>): Promise<T | null>;
  updateOne(
    filter: QueryFilter<T>,
    update: UpdateQuery<T>,
    options?: QueryOptions<T>
  ): Promise<T | null>;
  deleteById(id: string): Promise<T | null>;
  deleteMany(filter: QueryFilter<T>): Promise<number>;
  countDocuments(filter?: QueryFilter<T>): Promise<number>;
  exists(filter: QueryFilter<T>): Promise<boolean>;
}
