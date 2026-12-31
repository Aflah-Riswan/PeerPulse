import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "../../types/common.types";

interface PaginationControlsProps {
  pagination: PaginationMeta | null;
  itemLabel?: string;
  compact?: boolean;
  onPageChange: (nextPage: number) => void;
}

export const PaginationControls = ({
  pagination,
  itemLabel = "items",
  compact = false,
  onPageChange,
}: PaginationControlsProps) => {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  return (
    <div
      className={`flex items-center justify-between gap-2 ${
        compact
          ? "border-t border-slate-100 pt-3"
          : "rounded-2xl border border-slate-200 bg-white px-5 py-3.5"
      }`}
    >
      <span className="text-xs font-semibold text-slate-500">
        Page {pagination.page} of {pagination.totalPages}
        {!compact && ` (${pagination.total} ${itemLabel})`}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!pagination.hasPrevPage}
          onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft size={14} />
          <span>Prev</span>
        </button>
        <button
          type="button"
          disabled={!pagination.hasNextPage}
          onClick={() => onPageChange(pagination.page + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
