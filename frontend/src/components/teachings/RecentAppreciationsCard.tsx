import { AlertCircle, Heart, Loader2, RefreshCw, Star } from "lucide-react";
import type { PaginationMeta } from "../../types/common.types";
import type { TeachingAppreciationItem } from "../../types/my-teachings.types";
import { formatDate, getInitials } from "../../utils/format.utils";
import { DashboardCard } from "../common/DashboardCard";
import { PaginationControls } from "../common/PaginationControls";

interface RecentAppreciationsCardProps {
  appreciations: TeachingAppreciationItem[];
  pagination: PaginationMeta | null;
  totalReviewsCount: number;
  isLoading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

export const RecentAppreciationsCard = ({
  appreciations,
  pagination,
  totalReviewsCount,
  isLoading,
  error,
  onPageChange,
  onRetry,
}: RecentAppreciationsCardProps) => {
  return (
    <DashboardCard
      icon={<Heart size={18} />}
      iconBgClass="bg-rose-50 text-rose-600"
      title="Recent Appreciations"
      subtitle="Student feedback from your sessions"
      headerAction={
        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
          {totalReviewsCount} {totalReviewsCount === 1 ? "Review" : "Reviews"}
        </span>
      }
    >
      <div className="flex flex-col gap-3 p-5">
        {isLoading ? (
          <div className="flex items-center justify-center py-6 text-xs font-semibold text-slate-500">
            <Loader2 size={16} className="mr-2 animate-spin text-indigo-500" />
            <span>Loading student feedback...</span>
          </div>
        ) : error ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
            >
              <RefreshCw size={12} />
              <span>Retry</span>
            </button>
          </div>
        ) : appreciations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-6 text-center">
            <p className="text-xs font-semibold text-slate-600">
              No student reviews yet. Feedback and ratings from completed teaching sessions will
              appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {appreciations.map((review) => (
              <div
                key={review.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {review.student.avatarUrl ? (
                      <img
                        src={review.student.avatarUrl}
                        alt={review.student.fullName}
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700">
                        {getInitials(review.student.fullName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {review.student.fullName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {formatDate(review.createdAt)} · {review.topic}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-extrabold text-amber-700">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {review.rating.toFixed(1)}
                  </span>
                </div>

                {review.comment && (
                  <p className="text-xs leading-relaxed text-slate-700">"{review.comment}"</p>
                )}

                {review.compliments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {review.compliments.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <PaginationControls
          pagination={pagination}
          compact
          onPageChange={onPageChange}
        />
      </div>
    </DashboardCard>
  );
};
