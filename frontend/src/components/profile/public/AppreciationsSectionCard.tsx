import { MessageSquare, Star } from "lucide-react";
import type { UserProfileDto } from "../../../types/user-profile.types";

interface AppreciationsSectionCardProps {
  profile: UserProfileDto;
}

export const AppreciationsSectionCard = ({
  profile,
}: AppreciationsSectionCardProps) => {
  const filledStars = Math.round(profile.averageRating);

  return (
    <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          Student Appreciations
        </h2>
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          Real feedback and reviews left by session peers
        </p>
      </div>

      {/* Real Rating Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <div className="flex items-center gap-4">
          <div className="text-4xl font-extrabold tracking-tight text-slate-900">
            {profile.averageRating.toFixed(1)}
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={17}
                  className={
                    star <= filledStars
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  }
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {profile.totalReviewsCount} verified{" "}
              {profile.totalReviewsCount === 1 ? "rating" : "ratings"}
            </span>
          </div>
        </div>

        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
          {profile.sessionsCompleted}{" "}
          {profile.sessionsCompleted === 1 ? "session" : "sessions"} completed
        </span>
      </div>

      {/* Empty state until peer reviews service is implemented */}
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center">
        <MessageSquare size={24} className="text-slate-400" />
        <p className="text-sm font-bold text-slate-700">
          {profile.totalReviewsCount === 0
            ? "No peer reviews yet"
            : "Detailed review feed coming soon"}
        </p>
        <p className="max-w-md text-xs text-slate-500">
          {profile.totalReviewsCount === 0
            ? "Complete sessions with peers to start receiving appreciations and star ratings here."
            : "Individual peer review cards and star breakdown bars will appear once the reviews service is connected."}
        </p>
      </div>
    </section>
  );
};
