import { Loader2, RotateCcw, Save, X } from "lucide-react";

interface ProfileSaveDockProps {
  isDirty: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onReset: () => void;
}

export const ProfileSaveDock = ({
  isDirty,
  isSubmitting,
  onCancel,
  onReset,
}: ProfileSaveDockProps) => {
  return (
    <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3.5 shadow-lg shadow-slate-900/5 backdrop-blur-md">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X size={16} />
        <span>Cancel &amp; Return to Public View</span>
      </button>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onReset}
          disabled={!isDirty || isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>

        <button
          type="submit"
          disabled={!isDirty || isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:from-indigo-600 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
