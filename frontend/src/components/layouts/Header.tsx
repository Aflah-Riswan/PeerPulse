import {
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  Moon,
  Search,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.HOME]: "Overview",
  [ROUTES.SKILL_EXCHANGE]: "Skill Exchange",
  [ROUTES.MY_LEARNINGS]: "My Learnings",
  [ROUTES.MY_TEACHINGS]: "My Teachings",
  [ROUTES.USER_PROFILE]: "Profile",
};

export const Header = () => {
  const { pathname } = useLocation();
  const pageTitle = PAGE_TITLES[pathname] ?? "Overview";

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md md:px-8">
      {/* Left: Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-400">
        <span className="font-semibold text-slate-600">Home</span>
        <ChevronRight size={14} />
        <span className="font-bold text-slate-900">{pageTitle}</span>
      </nav>

      {/* Center: Global Search Bar */}
      <div className="relative hidden max-w-[480px] flex-1 md:block">
        <div className="relative flex w-full items-center">
          <Search
            size={17}
            className="pointer-events-none absolute left-3.5 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search topics, mentors, or circles..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pr-16 pl-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          />
          <span className="pointer-events-none absolute right-3 rounded-md border border-slate-200 bg-slate-200/70 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">
            ⌘K
          </span>
        </div>
      </div>

      {/* Right: Action Buttons & Widgets */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-sm shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-600 sm:text-sm"
        >
          <Check size={16} />
          <span>+ Add Task</span>
        </button>

        <button
          type="button"
          title="Today's Tasks Drawer"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-500 hover:bg-slate-100"
        >
          <ClipboardList size={18} />
        </button>

        <button
          type="button"
          title="View Wallet Balance"
          className="flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-sm font-bold text-amber-700 transition hover:-translate-y-0.5"
        >
          <span>🪙</span>
          <span>540</span>
        </button>

        <button
          type="button"
          title="Notifications"
          className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-500 hover:bg-slate-100"
        >
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-[10px] font-extrabold text-white">
            2
          </span>
        </button>

        <button
          type="button"
          title="Toggle Theme"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-500 hover:bg-slate-100"
        >
          <Moon size={18} />
        </button>
      </div>
    </header>
  );
};
