export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type SortDirection = "asc" | "desc";

export interface FindManyOptions {
  sort?: Record<string, SortDirection>;
  skip?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export type TransactionContext = unknown;
