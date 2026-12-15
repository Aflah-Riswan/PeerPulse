import { Eye, Settings } from "lucide-react";

export type ProfileViewMode = "public" | "edit";

interface ProfileModeBarProps {
  mode: ProfileViewMode;
  onChangeMode: (mode: ProfileViewMode) => void;
}

export const ProfileModeBar = ({ mode, onChangeMode }: ProfileModeBarProps) => {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs sm:px-6">
      <div className="flex flex-wrap items-baseline gap-2">
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          My Profile
        </h1>
        <span className="text-sm font-medium text-slate-500">
          {mode === "public"
            ? "• Public identity & credentials"
            : "• Edit details, skills & security"}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Profile view mode"
        className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "public"}
          onClick={() => onChangeMode("public")}
          title="View profile as visible to the community"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
            mode === "public"
              ? "bg-white text-indigo-600 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Eye size={16} />
          <span>Public View</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "edit"}
          onClick={() => onChangeMode("edit")}
          title="Edit your bio, avatar, credentials & password"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
            mode === "edit"
              ? "bg-white text-indigo-600 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Settings size={16} />
          <span>Edit Profile &amp; Settings</span>
        </button>
      </div>
    </section>
  );
};
