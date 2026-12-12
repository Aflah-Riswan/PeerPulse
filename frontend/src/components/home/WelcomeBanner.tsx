import { CalendarCheck, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import type { UserHomeDto } from "../../types/user-profile.types";

interface WelcomeBannerProps {
  user: UserHomeDto;
}

export const WelcomeBanner = ({ user }: WelcomeBannerProps) => {
  const taskLabel =
    user.pendingTaskCount === 1 ? "1 pending task" : `${user.pendingTaskCount} pending tasks`;

  return (
    <section className="relative flex items-center justify-between overflow-hidden rounded-[20px] border border-slate-200 bg-gradient-to-br from-indigo-500/8 via-purple-500/8 to-emerald-500/5 p-5 sm:px-8 sm:py-7">
      <div className="z-10 flex flex-col gap-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[1.75rem]">
          Welcome back,{" "}
          <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
            {user.fullName}
          </span>
          . Ready to learn?
        </h1>
        <p className="text-sm text-slate-600 sm:text-[0.95rem]">
          You have {taskLabel} on your study roadmap and {user.sessionsCompleted} sessions completed.
        </p>

        <div className="mt-2.5 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs">
            <CalendarCheck size={15} className="text-indigo-500" />
            <span>
              {user.isProUnlocked
                ? "Pro Unlocked"
                : `Free Sessions: ${user.freeSessionCount}/${user.freeSessionTarget}`}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs">
            <Trophy size={15} className="text-indigo-500" />
            <span>AI Avg Score: {user.averageAiScore}%</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs">
            <ShieldCheck size={15} className="text-indigo-500" />
            <span>
              Reputation Score: {user.reputationScore} XP
              {user.isVerifiedMentor ? " (Verified Mentor)" : ""}
            </span>
          </div>
        </div>
      </div>

      <Sparkles
        size={120}
        className="pointer-events-none absolute top-1/2 right-8 hidden -translate-y-1/2 text-indigo-500 opacity-15 md:block"
      />
    </section>
  );
};