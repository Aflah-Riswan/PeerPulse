import { AppLayout } from "../../components/layouts/AppLayout";
import { WelcomeBanner } from "../../components/home/WelcomeBanner";
import { TasksCard } from "../../components/home/TasksCard";
import { UpcomingSessionsCard } from "../../components/home/UpcomingSessionsCard";
import { OnlineBuddiesCard } from "../../components/home/OnlineBuddiesCard";
import { AiInsightsCard } from "../../components/home/AiInsightsCard";
import { QuickAlertCard } from "../../components/home/QuickAlertCard";
import { useHomeData } from "../../hooks/useHomeData";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export const HomePage = () => {

  const  { data, isLoading, error, refetch } = useHomeData()

  return (
  <AppLayout>
      {isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
            <Loader2 size={20} className="animate-spin text-indigo-500" />
            <span>Loading your dashboard...</span>
          </div>
        </div>
      ) : error || !data ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-rose-700">
            <AlertCircle size={20} className="shrink-0 text-rose-600" />
            <span>{error ?? "Unable to load home data."}</span>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <>
          <WelcomeBanner user={data} />

          {/* Two-Column Grid (60% Left / 40% Right on xl screens) */}
          <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[3fr_2fr]">
            <TasksCard pendingTaskCount={data.pendingTaskCount} />
            <div className="flex flex-col gap-6">
              <UpcomingSessionsCard />
              <OnlineBuddiesCard />
              <AiInsightsCard user = {data} />
              <QuickAlertCard />
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
};