import { AlertCircle, BadgeCheck, Loader2, RefreshCw, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import type { FavoriteMentorItem } from "../../types/my-learnings.types";
import { getInitials } from "../../utils/format.utils";
import { DashboardCard } from "../common/DashboardCard";

interface FavoriteMentorsCardProps {
  mentors: FavoriteMentorItem[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const FavoriteMentorsCard = ({
  mentors,
  isLoading,
  error,
  onRetry,
}: FavoriteMentorsCardProps) => {
  return (
    <DashboardCard
      icon={<Star size={18} />}
      iconBgClass="bg-rose-50 text-rose-600"
      title="My Favorite Mentors"
      subtitle="Mentors you rated 4.5+ in completed sessions"
    >
      <div className="flex flex-col gap-3 p-5">
        {isLoading ? (
          <div className="flex items-center justify-center py-6 text-xs font-semibold text-slate-500">
            <Loader2 size={16} className="mr-2 animate-spin text-indigo-500" />
            <span>Loading favorite mentors...</span>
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
        ) : mentors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-6 text-center">
            <p className="text-xs font-semibold text-slate-600">
              No favorite mentors yet. Mentors you rate 4.5+ after completed sessions will appear
              here.
            </p>
            <Link
              to={ROUTES.SKILL_EXCHANGE}
              className="mt-2.5 inline-block text-xs font-bold text-indigo-600 hover:underline"
            >
              Browse Mentors in Skill Exchange
            </Link>
          </div>
        ) : (
          mentors.map((item) => (
            <div
              key={item.mentor.id}
              className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition hover:border-indigo-200 hover:bg-white"
            >
              <div className="flex items-start gap-3">
                {item.mentor.avatarUrl ? (
                  <img
                    src={item.mentor.avatarUrl}
                    alt={item.mentor.fullName}
                    className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">
                    {getInitials(item.mentor.fullName)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {item.mentor.fullName}
                      </span>
                      {item.mentor.isVerifiedMentor && (
                        <BadgeCheck size={14} className="shrink-0 text-indigo-600" />
                      )}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-extrabold text-amber-700">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      {item.givenAverageRating.toFixed(1)}
                    </span>
                  </div>

                  {item.mentor.tagline && (
                    <p className="truncate text-xs text-slate-500">{item.mentor.tagline}</p>
                  )}

                  <p className="mt-1 text-[11px] font-semibold text-slate-600">
                    {item.completedSessionsWithYou} completed{" "}
                    {item.completedSessionsWithYou === 1 ? "session" : "sessions"}
                    {item.lastSessionTopic ? ` · Last: ${item.lastSessionTopic}` : ""}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
};
