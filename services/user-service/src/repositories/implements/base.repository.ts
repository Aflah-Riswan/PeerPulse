import { Document, Model, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import {
  FindManyOptions,
  PaginatedResult,
  PaginationMeta,
  SortDirection
} from "../../types/base.repository.types.js";
import { IBaseRepository } from "../interface/base.repository.interface.js";

export abstract class BaseRepository<
  T extends Document,
  TCreate = Partial<T>
> implements IBaseRepository<T, TCreate> {
  constructor(protected readonly model: Model<T>) {}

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

  async create(data: TCreate): Promise<T> {
    return this.model.create(data as Partial<T>);
  }

  async findById(id: string, select?: string): Promise<T | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const query = this.model.findById(id);
    if (select) {
      query.select(select);
    }
    return query.exec();
  }

  async findOne(filter: QueryFilter<T>, select?: string): Promise<T | null> {
    const query = this.model.findOne(filter);
    if (select) {
      query.select(select);
    }
    return query.exec();
  }

  async findMany(filter: QueryFilter<T> = {}, options?: FindManyOptions): Promise<T[]> {
    const query = this.model.find(filter);
    if (options?.select) {
      query.select(options.select);
    }
    if (options?.sort) {
      query.sort(options.sort);
    }
    if (typeof options?.skip === "number") {
      query.skip(options.skip);
    }
    if (typeof options?.limit === "number") {
      query.limit(options.limit);
    }
    return query.exec();
  }

  async findByIds(ids: string[]): Promise<T[]> {
    const validIds = [...new Set(ids)].filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return [];
    }
    return this.model.find({ _id: { $in: validIds } } as QueryFilter<T>).exec();
  }

  async findPaginated(
    filter: QueryFilter<T>,
    page: number,
    limit: number,
    sort: Record<string, SortDirection> = { createdAt: -1 }
  ): Promise<PaginatedResult<T>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, limit);
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      this.model.find(filter).sort(sort).skip(skip).limit(safeLimit).exec(),
      this.model.countDocuments(filter).exec()
    ]);

    return {
      items,
      pagination: this.buildPaginationMeta(total, safePage, safeLimit)
    };
  }

  async updateById(
    id: string,
    update: UpdateQuery<T>,
    options: QueryOptions<T> = {}
  ): Promise<T | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model
      .findByIdAndUpdate(id, update, { new: true, runValidators: true, ...options })
      .exec();
  }

  async updateOne(
    filter: QueryFilter<T>,
    update: UpdateQuery<T>,
    options: QueryOptions<T> = {}
  ): Promise<T | null> {
    return this.model
      .findOneAndUpdate(filter, update, { new: true, runValidators: true, ...options })
      .exec();
  }

  async deleteById(id: string): Promise<T | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model.findByIdAndDelete(id).exec();
  }

  async deleteMany(filter: QueryFilter<T>): Promise<number> {
    const result = await this.model.deleteMany(filter).exec();
    return result.deletedCount ?? 0;
  }

  async countDocuments(filter: QueryFilter<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  async exists(filter: QueryFilter<T>): Promise<boolean> {
    const doc = await this.model.exists(filter).exec();
    return doc !== null;
  }
}
