export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type SortDirection = 1 | -1 | "asc" | "desc";

export interface FindManyOptions {
  sort?: Record<string, SortDirection>;
  skip?: number;
  limit?: number;
  select?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}
