import { CheckCircle2, Crown, Info } from "lucide-react";
import type { MyTeachingSummary } from "../../types/my-teachings.types";
import { DashboardCard } from "../common/DashboardCard";

interface ProMentorTrackerCardProps {
  summary: MyTeachingSummary | null;
}

export const ProMentorTrackerCard = ({ summary }: ProMentorTrackerCardProps) => {
  const freeCount = summary?.freeSessionsTaughtCount ?? 0;
  const target = summary?.freeSessionTarget ?? 3;
  const rating = summary?.averageRating ?? 0;
  const isProUnlocked = summary?.isProUnlocked ?? false;

  const progressPercent = target > 0 ? Math.min(100, Math.round((freeCount / target) * 100)) : 0;
  const remaining = Math.max(0, target - freeCount);
  const ratingMet = rating >= 4.5;

  return (
    <DashboardCard
      icon={<Crown size={18} />}
      iconBgClass="bg-amber-50 text-amber-600"
      title="Path to Pro Mentor"
      subtitle="Qualification tracker from completed sessions"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">
              {isProUnlocked ? "Pro Mentor Unlocked" : `Progress: ${progressPercent}%`}
            </span>
            <span className="text-indigo-600">
              {freeCount} / {target} Free Sessions
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isProUnlocked
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                  : "bg-gradient-to-r from-indigo-500 to-purple-500"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  freeCount >= target
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {freeCount >= target ? <CheckCircle2 size={14} /> : "1"}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Complete {target} Free Sessions
                </p>
                <p className="text-[11px] text-slate-500">
                  {freeCount >= target
                    ? "Target reached"
                    : `${freeCount} completed · ${remaining} remaining`}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
              {freeCount}/{target}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  ratingMet
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {ratingMet ? <CheckCircle2 size={14} /> : "2"}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Maintain 4.5+ Star Rating</p>
                <p className="text-[11px] text-slate-500">
                  {rating > 0
                    ? `Current average: ${rating.toFixed(1)}`
                    : "No student ratings received yet"}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
              {rating > 0 ? `${rating.toFixed(1)} ★` : "—"}
            </span>
          </div>
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
            isProUnlocked
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-indigo-200 bg-indigo-50/70 text-indigo-800"
          }`}
        >
          <Info size={15} className="mt-0.5 shrink-0" />
          <p>
            {isProUnlocked
              ? "Pro Mentor unlocked! You can attach custom INR fees to your teaching offers."
              : `Complete ${remaining} more free teaching ${remaining === 1 ? "session" : "sessions"} to unlock paid Pro Mentor pricing tiers.`}
          </p>
        </div>
      </div>
    </DashboardCard>
  );
};
