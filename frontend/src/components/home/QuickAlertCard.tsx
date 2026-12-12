import { BellRing } from "lucide-react";

export const QuickAlertCard = () => {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 border-l-4 border-l-indigo-500 bg-white p-4.5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <BellRing size={15} />
        </div>
        <span className="text-sm font-bold text-slate-900">
          Pending Action Required
        </span>
      </div>

      <p className="text-xs leading-relaxed text-slate-600">
        <strong>Asin Khan</strong> accepted your request to teach{" "}
        <strong>Node.js Streams</strong>. Confirm your schedule to lock the session.
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-600"
        >
          Confirm Pod Schedule
        </button>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          Dismiss
        </button>
      </div>
    </section>
  );
};