import { Prisma } from "@prisma/client";
import type { IBaseRepository } from "../../application/interfaces/repositories/base.repository.interface.js";
import type {
  FindManyOptions,
  PaginatedResult,
  PaginationMeta,
  SortDirection,
  TransactionContext
} from "../../application/types/base-repository.types.js";
import { prisma } from "../database/prisma.js";
import type { PrismaModelOperations } from "../interfaces/prisma-model.interface.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export abstract class BaseRepository<
  TEntity,
  TRow,
  TCreateInput,
  TUpdateInput,
  TFilter = Record<string, unknown>
> implements IBaseRepository<TEntity, TCreateInput, TUpdateInput, TFilter> {
  protected abstract getModel(
    db: Prisma.TransactionClient | typeof prisma
  ): PrismaModelOperations<TRow, TCreateInput, TUpdateInput, TFilter>;

  protected abstract toEntity(row: TRow): TEntity;

  private getDbClient(tx?: TransactionContext): Prisma.TransactionClient | typeof prisma {
    return (tx as Prisma.TransactionClient | undefined) ?? prisma;
  }

  private getTable(
    tx?: TransactionContext
  ): PrismaModelOperations<TRow, TCreateInput, TUpdateInput, TFilter> {
    return this.getModel(this.getDbClient(tx));
  }

  protected isValidUuid(id: string): boolean {
    return UUID_REGEX.test(id);
  }

  protected buildPaginationMeta(total: number, page: number, limit: number): PaginationMeta {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };
  }

  async create(data: TCreateInput, tx?: TransactionContext): Promise<TEntity> {
    const createdRow = await this.getTable(tx).create({ data });
    return this.toEntity(createdRow);
  }

  async findById(id: string, tx?: TransactionContext): Promise<TEntity | null> {
    if (!this.isValidUuid(id)) return null;
    const row = await this.getTable(tx).findUnique({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findOne(filter: TFilter, tx?: TransactionContext): Promise<TEntity | null> {
    const row = await this.getTable(tx).findFirst({ where: filter });
    return row ? this.toEntity(row) : null;
  }

  async findMany(
    filter?: TFilter,
    options?: FindManyOptions,
    tx?: TransactionContext
  ): Promise<TEntity[]> {
    const rows = await this.getTable(tx).findMany({
      ...(filter !== undefined ? { where: filter } : {}),
      ...(options?.sort !== undefined ? { orderBy: options.sort } : {}),
      ...(typeof options?.skip === "number" ? { skip: options.skip } : {}),
      ...(typeof options?.limit === "number" ? { take: options.limit } : {})
    });
    return rows.map((row) => this.toEntity(row));
  }

  async findPaginated(
    filter: TFilter,
    page: number,
    limit: number,
    sort: Record<string, SortDirection> = { createdAt: "desc" },
    tx?: TransactionContext
  ): Promise<PaginatedResult<TEntity>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, limit);
    const skip = (safePage - 1) * safeLimit;
    const table = this.getTable(tx);

    const [rows, total] = await Promise.all([
      table.findMany({ where: filter, orderBy: sort, skip, take: safeLimit }),
      table.count({ where: filter })
    ]);

    return {
      items: rows.map((row) => this.toEntity(row)),
      pagination: this.buildPaginationMeta(total, safePage, safeLimit)
    };
  }

  async updateById(
    id: string,
    data: TUpdateInput,
    tx?: TransactionContext
  ): Promise<TEntity | null> {
    if (!this.isValidUuid(id)) return null;
    try {
      const updatedRow = await this.getTable(tx).update({ where: { id }, data });
      return this.toEntity(updatedRow);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async deleteById(id: string, tx?: TransactionContext): Promise<TEntity | null> {
    if (!this.isValidUuid(id)) return null;
    try {
      const deletedRow = await this.getTable(tx).delete({ where: { id } });
      return this.toEntity(deletedRow);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async count(filter?: TFilter, tx?: TransactionContext): Promise<number> {
    return this.getTable(tx).count(filter !== undefined ? { where: filter } : undefined);
  }

  async exists(filter: TFilter, tx?: TransactionContext): Promise<boolean> {
    const total = await this.count(filter, tx);
    return total > 0;
  }
}
