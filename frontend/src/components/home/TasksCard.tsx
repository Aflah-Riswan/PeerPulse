import { useState } from "react";
import {
  Calendar,
  Check,
  ClipboardList,
  Info,
  ListChecks,
  Plus,
  Trash2,
} from "lucide-react";
import { DashboardCard } from "../common/DashboardCard";

export interface TaskItem {
  id: string;
  title: string;
  topic: string;
  due: string;
  completed: boolean;
}

interface TasksCardProps {
  pendingTaskCount: number;
  tasks?: TaskItem[];
}

export const TasksCard = ({
  pendingTaskCount,
  tasks = [],
}: TasksCardProps) => {
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");

  const activeTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  const displayedTasks =
    activeTab === "active" ? activeTasks : completedTasks;
  const activeCount =
    tasks.length > 0 ? activeTasks.length : pendingTaskCount;

  return (
    <DashboardCard
      className="flex flex-col"
      icon={<ListChecks size={19} />}
      title="My Tasks"
      subtitle="Manage assignments, objectives & lesson prep"
      headerAction={
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
        >
          <Plus size={15} />
          <span>Add Task</span>
        </button>
      }
    >
      {/* Tabs Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-100/70 px-6 py-3.5">
        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("active")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "active"
                ? "bg-indigo-500 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Active Tasks</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                activeTab === "active" ? "bg-white/25" : "bg-slate-100"
              }`}
            >
              {activeCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("completed")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "completed"
                ? "bg-indigo-500 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Completed</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                activeTab === "completed" ? "bg-white/25" : "bg-slate-100"
              }`}
            >
              {completedTasks.length}
            </span>
          </button>
        </div>

        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
          <Info size={14} /> Click task to view details
        </span>
      </div>

      {/* Task List / Empty State */}
      <div className="flex max-h-[520px] min-h-[380px] flex-col gap-2.5 overflow-y-auto px-5 py-3">
        {displayedTasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
              <ClipboardList size={22} />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-bold text-slate-900">
                {activeTab === "active"
                  ? "No tasks yet"
                  : "No completed tasks yet"}
              </h4>
              <p className="max-w-xs text-xs text-slate-500">
                {activeTab === "active"
                  ? "You haven't added any study tasks or lesson prep items yet. Create one to track your roadmap."
                  : "Tasks you mark as completed will appear here."}
              </p>
            </div>
            {activeTab === "active" && (
              <button
                type="button"
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
              >
                <Plus size={14} />
                <span>Create Your First Task</span>
              </button>
            )}
          </div>
        ) : (
          displayedTasks.map((task) => (
            <div
              key={task.id}
              className={`group flex cursor-pointer items-center justify-between gap-3.5 rounded-xl border border-slate-200 px-4 py-3.5 transition hover:translate-x-0.5 hover:border-indigo-200 hover:bg-slate-50 ${
                task.completed ? "bg-slate-50/80 opacity-75" : "bg-white"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <div
                  className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border-2 text-white ${
                    task.completed
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-indigo-400 bg-white"
                  }`}
                >
                  {task.completed && <Check size={13} strokeWidth={3} />}
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <span
                    className={`truncate text-sm font-semibold ${
                      task.completed
                        ? "text-slate-400 line-through"
                        : "text-slate-900"
                    }`}
                  >
                    {task.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                      {task.topic}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Calendar size={12} /> {task.due}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
};