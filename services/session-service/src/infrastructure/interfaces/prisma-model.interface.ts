export interface PrismaModelOperations<TRow, TCreateInput, TUpdateInput, TFilter> {
  create(args: { data: TCreateInput }): Promise<TRow>;
  findUnique(args: { where: { id: string } }): Promise<TRow | null>;
  findFirst(args: { where: TFilter }): Promise<TRow | null>;
  findMany(args?: {
    where?: TFilter;
    orderBy?: unknown;
    skip?: number;
    take?: number;
  }): Promise<TRow[]>;
  update(args: { where: { id: string }; data: TUpdateInput }): Promise<TRow>;
  delete(args: { where: { id: string } }): Promise<TRow>;
  count(args?: { where?: TFilter }): Promise<number>;
}
