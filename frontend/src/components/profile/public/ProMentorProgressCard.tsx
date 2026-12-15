import { Check, CheckCircle2, Crown, Info } from "lucide-react";
import type { UserProfileDto } from "../../../types/user-profile.types";

interface ProMentorProgressCardProps {
  profile: UserProfileDto;
}

const RATING_TARGET = 4.5;

export const ProMentorProgressCard = ({
  profile,
}: ProMentorProgressCardProps) => {
  const target = profile.freeSessionTarget;
  const completed = profile.freeSessionCount;
  const progressPercent =
    profile.isProUnlocked || target === 0
      ? 100
      : Math.min(100, Math.round((completed / target) * 100));

  const sessionsMet = profile.isProUnlocked || completed >= target;
  const ratingMet =
    profile.totalReviewsCount > 0 && profile.averageRating >= RATING_TARGET;

  return (
    <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-500/30">
            <Crown size={22} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
              Pro Mentor Status
            </h2>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Track qualification journey to unlock paid 1-on-1 mentoring pods
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
            profile.isProUnlocked
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          {profile.isProUnlocked ? (
            <>
              <CheckCircle2 size={14} />
              <span>Pro Unlocked</span>
            </>
          ) : (
            <span>In Progress</span>
          )}
        </span>
      </div>

      {/* Progress Track */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600">
            Journey Progress: {progressPercent}%
          </span>
          <span className="text-indigo-600">
            {completed} of {target} Free Sessions
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              profile.isProUnlocked
                ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                : "bg-gradient-to-r from-indigo-500 to-purple-500"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Milestone Steps Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            sessionsMet
              ? "border-emerald-200 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-3">
            {sessionsMet ? (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check size={16} strokeWidth={2.8} />
              </div>
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-indigo-500 bg-indigo-50 text-sm font-extrabold text-indigo-600">
                1
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-900">
                Complete {target} Free Sessions
              </span>
              <span className="text-xs text-slate-500">
                Community knowledge exchange
              </span>
            </div>
          </div>
          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
              sessionsMet
                ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                : "border-indigo-200 bg-indigo-50 text-indigo-700"
            }`}
          >
            {completed} / {target} Completed
          </span>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            ratingMet
              ? "border-emerald-200 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-3">
            {ratingMet ? (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check size={16} strokeWidth={2.8} />
              </div>
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-indigo-500 bg-indigo-50 text-sm font-extrabold text-indigo-600">
                2
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-900">
                Maintain a {RATING_TARGET}+ Star Rating
              </span>
              <span className="text-xs text-slate-500">
                High student satisfaction
              </span>
            </div>
          </div>
          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
              ratingMet
                ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {profile.totalReviewsCount > 0
              ? `${profile.averageRating.toFixed(1)} ★ (Target: ${RATING_TARGET})`
              : `No reviews yet (Target: ${RATING_TARGET})`}
          </span>
        </div>
      </div>

      {/* State Banner */}
      <div
        className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
          profile.isProUnlocked
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-800"
        }`}
      >
        {profile.isProUnlocked ? (
          <>
            <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
            <span>
              {profile.fullName} has unlocked Pro Mentor status!
            </span>
          </>
        ) : (
          <>
            <Info size={17} className="shrink-0 text-amber-600" />
            <span>
              {profile.fullName} is currently offering free community sessions (
              {completed}/{target}) to unlock Pro Status.
            </span>
          </>
        )}
      </div>
    </section>
  );
};
