import type { ReactNode } from "react";

interface DashboardCardProps {
  icon: ReactNode;
  iconBgClass?: string;
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  className?: string;
  noHeaderBorder?: boolean;
  children: ReactNode;
}

export const DashboardCard = ({
  icon,
  iconBgClass = "bg-indigo-50 text-indigo-600",
  title,
  subtitle,
  headerAction,
  className = "",
  noHeaderBorder = false,
  children,
}: DashboardCardProps) => {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-3 ${
          noHeaderBorder ? "pb-4" : "border-b border-slate-100 px-6 py-5"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
          >
            {icon}
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">
              {title}
            </h3>
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {headerAction}
      </div>

      {children}
    </section>
  );
};