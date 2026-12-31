import { Clock } from "lucide-react";
import type { ReactNode } from "react";

interface ComingSoonCardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
}

export const ComingSoonCard = ({
  title = "Data will come soon",
  description = "This section is ready for upcoming backend integration.",
  action,
}: ComingSoonCardProps) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-xs">
        <Clock size={20} />
      </div>
      <h4 className="text-sm font-bold text-slate-700">{title}</h4>
      <p className="max-w-md text-xs leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
