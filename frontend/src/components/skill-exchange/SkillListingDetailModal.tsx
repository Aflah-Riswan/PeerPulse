import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  CalendarCheck,
  Clock,
  Handshake,
  Languages,
  Loader2,
  Star,
  X,
} from "lucide-react";
import { useSkillListingDetails } from "../../hooks/useSkillListingDetails";
import type { SkillListingItem } from "../../types/skill-listing.types";
import { getInitials } from "../../utils/format.utils";

interface SkillListingDetailModalProps {
  listingId: string;
  currentUserId?: string;
  onClose: () => void;
  onActionClick?: (listing: SkillListingItem) => void;
}

export const SkillListingDetailModal = ({
  listingId,
  currentUserId,
  onClose,
  onActionClick,
}: SkillListingDetailModalProps) => {
  const { listing, isLoading, error } = useSkillListingDetails(listingId);
  const isOwner = Boolean(currentUserId && listing?.userId === currentUserId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="listing-detail-title" className="text-base font-extrabold text-slate-900">
            Skill Listing Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="flex min-h-[220px] items-center justify-center gap-2 text-sm font-medium text-slate-500">
              <Loader2 size={18} className="animate-spin text-indigo-500" />
              <span>Loading details...</span>
            </div>
          ) : error || !listing ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error ?? "Unable to load listing details."}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      listing.type === "learn"
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-purple-50 text-purple-700"
                    }`}
                  >
                    {listing.type === "learn" ? "Learning Request" : "Teaching Offer"}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    {listing.category}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 capitalize">
                    {listing.level}
                  </span>
                </div>

                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                    listing.pricingType === "free"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {listing.pricingType === "free" ? "Free Session" : `₹${listing.priceInr}`}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900">{listing.topic}</h3>
                <p className="mt-1 text-xs font-semibold text-indigo-600">
                  Urgency: {listing.urgency || "Flexible"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">
                  {listing.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
                  <Calendar size={15} className="shrink-0 text-indigo-500" />
                  <div>
                    <div className="font-bold text-slate-800">Preferred / Deadline</div>
                    <div>
                      {listing.preferredDate || "Flexible"}{" "}
                      {listing.deadlineDate ? `→ ${listing.deadlineDate}` : ""}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
                  <Clock size={15} className="shrink-0 text-indigo-500" />
                  <div>
                    <div className="font-bold text-slate-800">Time &amp; Duration</div>
                    <div>
                      {listing.timeOfDay} {listing.targetTime ? `(${listing.targetTime})` : ""} •{" "}
                      {listing.durationMinutes} min
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600 sm:col-span-2">
                  <Languages size={15} className="shrink-0 text-indigo-500" />
                  <div>
                    <span className="font-bold text-slate-800">Languages: </span>
                    <span>
                      {listing.preferredLanguage}
                      {listing.secondaryLanguage && listing.secondaryLanguage !== "None"
                        ? `, ${listing.secondaryLanguage}`
                        : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Creator Card */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3">
                  {listing.creator.avatarUrl ? (
                    <img
                      src={listing.creator.avatarUrl}
                      alt={listing.creator.fullName}
                      className="h-11 w-11 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700">
                      {getInitials(listing.creator.fullName)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">
                        {listing.creator.fullName}
                      </span>
                      {listing.creator.isVerifiedMentor && (
                        <BadgeCheck size={15} className="text-indigo-600" />
                      )}
                    </div>
                    {listing.creator.tagline && (
                      <p className="text-xs text-slate-500">{listing.creator.tagline}</p>
                    )}
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star size={12} className="fill-amber-400 text-amber-400" />
                        {listing.creator.averageRating.toFixed(1)} (
                        {listing.creator.totalReviewsCount})
                      </span>
                      <span>•</span>
                      <span>{listing.creator.reputationScore} XP</span>
                    </div>
                  </div>
                </div>
              </div>

              {isOwner && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
                  This is your own {listing.type === "learn" ? "learning request" : "teaching offer"}. You can edit, pause, or delete it from{" "}
                  {listing.type === "learn" ? "My Learnings" : "My Teachings"}.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Close
          </button>

          {listing && !isOwner && listing.status === "open" && onActionClick && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onActionClick(listing);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                listing.type === "learn"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {listing.type === "learn" ? <Handshake size={16} /> : <CalendarCheck size={16} />}
              <span>{listing.type === "learn" ? "Offer to Teach" : "Book 1-on-1 Session"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
