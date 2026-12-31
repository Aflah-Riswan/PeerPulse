import {
  AlertCircle,
  Loader2,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import type { PaginationMeta } from "../../types/common.types";
import type { SkillListingItem, SkillListingStatus } from "../../types/skill-listing.types";
import { formatDate } from "../../utils/format.utils";
import { DashboardCard } from "../common/DashboardCard";
import { PaginationControls } from "../common/PaginationControls";

interface OwnListingSideCardProps {
  listingType: "learn" | "teach";
  title: string;
  subtitle: string;
  icon: ReactNode;
  iconBgClass: string;
  listings: SkillListingItem[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  busyId: string | null;
  statusFilter: SkillListingStatus | "all";
  onStatusFilterChange: (status: SkillListingStatus | "all") => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onNewClick: () => void;
  onEditClick: (listing: SkillListingItem) => void;
  onToggleStatus: (listing: SkillListingItem) => Promise<boolean | void>;
  onDelete: (listingId: string) => Promise<boolean | void>;
}

const STATUS_BADGE_MAP: Record<SkillListingStatus, string> = {
  open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  closed: "bg-slate-100 text-slate-600 border-slate-200",
  matched: "bg-indigo-50 text-indigo-700 border-indigo-200",
  completed: "bg-purple-50 text-purple-700 border-purple-200",
  taken_down: "bg-rose-50 text-rose-700 border-rose-200",
};

export const OwnListingSideCard = ({
  listingType,
  title,
  subtitle,
  icon,
  iconBgClass,
  listings,
  pagination,
  isLoading,
  error,
  busyId,
  statusFilter,
  onStatusFilterChange,
  onPageChange,
  onRetry,
  onNewClick,
  onEditClick,
  onToggleStatus,
  onDelete,
}: OwnListingSideCardProps) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const label = listingType === "learn" ? "learning request" : "teaching offer";

  return (
    <DashboardCard
      icon={icon}
      iconBgClass={iconBgClass}
      title={title}
      subtitle={subtitle}
      headerAction={
        <button
          type="button"
          onClick={onNewClick}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
        >
          <Plus size={14} />
          <span>New</span>
        </button>
      }
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: "all", label: "All" },
                { value: "open", label: "Open" },
                { value: "closed", label: "Paused" },
                ...(listingType === "learn"
                  ? [{ value: "matched" as const, label: "Matched" }]
                  : []),
              ] as Array<{ value: SkillListingStatus | "all"; label: string }>
            ).map((chip) => (
              <button
                key={chip.value}
                type="button"
                onClick={() => onStatusFilterChange(chip.value)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  statusFilter === chip.value
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <Link
            to={ROUTES.SKILL_EXCHANGE}
            className="text-[11px] font-bold text-indigo-600 hover:underline"
          >
            Skill Exchange
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-xs font-semibold text-slate-500">
            <Loader2 size={16} className="mr-2 animate-spin text-indigo-500" />
            <span>Loading your {label}s...</span>
          </div>
        ) : error ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
            >
              <RefreshCw size={12} />
              <span>Retry</span>
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-7 text-center">
            <p className="text-xs font-semibold text-slate-600">
              No {listingType === "learn" ? "learning requests" : "teaching offers"} found.
            </p>
            <button
              type="button"
              onClick={onNewClick}
              className="mt-2.5 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Plus size={13} />
              <span>Post {listingType === "learn" ? "Request" : "Offer"}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {listings.map((item) => {
              const isBusy = busyId === item.id;
              const isLocked = item.status === "completed" || item.status === "taken_down";
              const isConfirming = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition hover:border-indigo-200 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                      {item.category}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                        STATUS_BADGE_MAP[item.status]
                      }`}
                    >
                      {item.status === "closed" ? "Paused" : item.status}
                    </span>
                  </div>

                  <h4 className="line-clamp-2 text-sm font-bold text-slate-900">{item.topic}</h4>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span
                      className={`font-bold ${
                        item.pricingType === "free" ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {item.pricingType === "free" ? "Free Exchange" : `₹${item.priceInr}`}
                    </span>
                    <span>
                      {item.level} · {formatDate(item.createdAt)}
                    </span>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs">
                      <span className="font-bold text-rose-700">Delete this {label}?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmDeleteId(null);
                            void onDelete(item.id);
                          }}
                          className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {isBusy ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isBusy || isLocked}
                        onClick={() => onEditClick(item)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Pencil size={12} />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isLocked}
                        onClick={() => void onToggleStatus(item)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : item.status === "open" ? (
                          <Pause size={12} />
                        ) : (
                          <Play size={12} />
                        )}
                        <span>
                          {item.status === "open"
                            ? "Pause"
                            : item.status === "matched"
                              ? "Reactivate"
                              : "Resume"}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isLocked}
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete ${label}`}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <PaginationControls
          pagination={pagination}
          compact
          onPageChange={onPageChange}
        />
      </div>
    </DashboardCard>
  );
};
