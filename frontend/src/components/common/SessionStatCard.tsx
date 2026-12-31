import type { ReactNode } from "react";

interface SessionStatCardProps {
  icon: ReactNode;
  iconWrapClass: string;
  badgeText: string;
  badgeClass: string;
  value: string;
  valueUnit?: string;
  label: string;
  subtext: string;
  progressPercent?: number;
  isLoading?: boolean;
  onBadgeClick?: () => void;
}

export const SessionStatCard = ({
  icon,
  iconWrapClass,
  badgeText,
  badgeClass,
  value,
  valueUnit,
  label,
  subtext,
  progressPercent,
  isLoading = false,
  onBadgeClick,
}: SessionStatCardProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconWrapClass}`}
        >
          {icon}
        </div>

        {onBadgeClick ? (
          <button
            type="button"
            onClick={onBadgeClick}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition hover:brightness-95 ${badgeClass}`}
          >
            {badgeText}
          </button>
        ) : (
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}>
            {badgeText}
          </span>
        )}
      </div>

      <div>
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
        ) : (
          <div className="flex items-baseline gap-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
            <span>{value}</span>
            {valueUnit && <span className="text-sm font-bold text-slate-400">{valueUnit}</span>}
          </div>
        )}
        <div className="mt-0.5 text-sm font-bold text-slate-800">{label}</div>
      </div>

      {progressPercent !== undefined && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
            style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
          />
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-500">{subtext}</p>
    </div>
  );
};
