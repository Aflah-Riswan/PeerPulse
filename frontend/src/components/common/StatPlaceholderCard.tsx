import type { ReactNode } from "react";

interface StatPlaceholderCardProps {
  icon: ReactNode;
  iconWrapClass: string;
  badgeText: string;
  badgeClass: string;
  label: string;
  hint?: string;
}

export const StatPlaceholderCard = ({
  icon,
  iconWrapClass,
  badgeText,
  badgeClass,
  label,
  hint = "Data will come soon",
}: StatPlaceholderCardProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconWrapClass}`}
        >
          {icon}
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}>
          {badgeText}
        </span>
      </div>

      <div>
        <div className="text-2xl font-extrabold text-slate-400">—</div>
        <div className="text-sm font-bold text-slate-800">{label}</div>
      </div>

      <p className="text-xs text-slate-500">{hint}</p>
    </div>
  );
};
