import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Cell, Pie, PieChart } from "recharts";
import { DashboardCard } from "../common/DashboardCard";
import type { UserHomeDto } from "../../types/user-profile.types";

export interface AiEvaluationSummary {
  topic: string;
  difficulty: string;
  questionCount: number;
  strength?: string;
  knowledgeGap?: string;
}

interface AiInsightsCardProps {
  user: UserHomeDto;
  latestEvaluation?: AiEvaluationSummary | null;
}

export const AiInsightsCard = ({
  user,
  latestEvaluation = null,
}: AiInsightsCardProps) => {
  const hasAiExam = user.averageAiScore > 0;
  const clampedScore = Math.min(100, Math.max(0, user.averageAiScore));
  const gaugeData = [
    { name: "Score", value: clampedScore, color: "#6366f1" },
    { name: "Remaining", value: 100 - clampedScore, color: "#e2e8f0" },
  ];

  return (
    <DashboardCard
      className="bg-gradient-to-br from-white to-indigo-500/5 p-5"
      noHeaderBorder
      icon={<Brain size={18} />}
      iconBgClass="bg-violet-50 text-violet-600"
      title="AI Arena Insights"
      subtitle={
        hasAiExam
          ? "Your AI mock interview performance"
          : "Automated mock interviews & skill checks"
      }
    >
      {!hasAiExam ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600">
            <Brain size={22} />
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-sm font-bold text-slate-900">
              No AI exams taken yet
            </h4>
            <p className="max-w-xs text-xs text-slate-500">
              Complete your first AI Arena mock interview to see your average
              score, strengths, and knowledge gaps here.
            </p>
          </div>
          <button
            type="button"
            className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-700"
          >
            <span>Start Your First AI Exam</span>
            <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-600">
                <Sparkles size={13} />{" "}
                {latestEvaluation ? "Latest Evaluation" : "Overall Performance"}
              </span>
              <h4 className="text-base font-bold text-slate-900">
                {latestEvaluation
                  ? latestEvaluation.topic
                  : "AI Arena Average Score"}
              </h4>
              <span className="text-xs text-slate-400">
                {latestEvaluation ? (
                  <>
                    Difficulty: <strong>{latestEvaluation.difficulty}</strong> •{" "}
                    {latestEvaluation.questionCount} questions
                  </>
                ) : (
                  "Based on your completed AI Arena sessions"
                )}
              </span>
            </div>

            {/* Dynamic Score Gauge (Recharts) */}
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <PieChart width={64} height={64}>
                <Pie
                  data={gaugeData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={24}
                  outerRadius={30}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  cornerRadius={4}
                  isAnimationActive={false}
                >
                  {gaugeData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              <span className="absolute text-sm font-extrabold text-slate-900">
                {clampedScore}%
              </span>
            </div>
          </div>

          {latestEvaluation &&
            (latestEvaluation.strength || latestEvaluation.knowledgeGap) && (
              <div className="flex flex-col gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3">
                {latestEvaluation.strength && (
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <CheckCircle2
                      size={15}
                      className="shrink-0 text-emerald-500"
                    />
                    <span>
                      <strong>Strength:</strong> {latestEvaluation.strength}
                    </span>
                  </div>
                )}
                {latestEvaluation.knowledgeGap && (
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <AlertCircle
                      size={15}
                      className="shrink-0 text-amber-500"
                    />
                    <span>
                      <strong>Knowledge Gap:</strong>{" "}
                      {latestEvaluation.knowledgeGap}
                    </span>
                  </div>
                )}
              </div>
            )}

          <button
            type="button"
            className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-600 transition hover:bg-violet-600 hover:text-white"
          >
            <span>Retest or Challenge a Peer in AI Arena</span>
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </DashboardCard>
  );
};