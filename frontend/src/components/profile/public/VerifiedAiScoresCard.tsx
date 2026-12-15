import { Bot, Sparkles } from "lucide-react";
import type { UserProfileDto } from "../../../types/user-profile.types";

interface VerifiedAiScoresCardProps {
  profile: UserProfileDto;
}

export const VerifiedAiScoresCard = ({ profile }: VerifiedAiScoresCardProps) => {
  return (
    <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Verified AI Scores
          </h2>
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Validated benchmark scores from AI Arena mock technical interviews
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700">
          <Sparkles size={14} />
          <span>Average AI Score: {profile.averageAiScore}%</span>
        </span>
      </div>

      {/* Empty state until AI Arena service is implemented */}
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center">
        <Bot size={24} className="text-slate-400" />
        <p className="text-sm font-bold text-slate-700">
          No topic benchmarks yet
        </p>
        <p className="max-w-md text-xs text-slate-500">
          Topic-level verified AI Arena interview scores will appear here once the AI
          Arena service is connected.
        </p>
      </div>
    </section>
  );
};
