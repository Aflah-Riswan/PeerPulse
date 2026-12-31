import {
  BadgeCheck,
  Calendar,
  CalendarCheck,
  Clock,
  Eye,
  GraduationCap,
  HandHelping,
  Handshake,
  Hourglass,
  Languages,
  Star,
} from "lucide-react";
import type { SkillListingItem } from "../../types/skill-listing.types";
import { getInitials } from "../../utils/format.utils";

interface SkillListingCardProps {
  listing: SkillListingItem;
  isOwner?: boolean;
  onViewDetails: (listingId: string) => void;
  onActionClick?: (listing: SkillListingItem) => void;
}

const LEVEL_BADGE_MAP: Record<SkillListingItem["level"], string> = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced: "bg-rose-50 text-rose-700 border-rose-200",
};

export const SkillListingCard = ({
  listing,
  isOwner = false,
  onViewDetails,
  onActionClick,
}: SkillListingCardProps) => {
  const isLearn = listing.type === "learn";

  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-col gap-4">
        {/* Top Row: Fixed Single Horizontal Header Alignment */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${
                isLearn ? "bg-indigo-50 text-indigo-700" : "bg-purple-50 text-purple-700"
              }`}
            >
              {isLearn ? <HandHelping size={13} /> : <GraduationCap size={13} />}
              <span>{isLearn ? "Learning Request" : "Teaching Offer"}</span>
            </span>

            <span
              title={listing.category}
              className="max-w-[170px] truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold whitespace-nowrap text-slate-700"
            >
              {listing.category}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap capitalize ${
                LEVEL_BADGE_MAP[listing.level]
              }`}
            >
              {listing.level}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap ${
                listing.pricingType === "free"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {listing.pricingType === "free" ? "Free" : `₹${listing.priceInr}`}
            </span>
          </div>
        </div>

        {/* Fixed-Height Content Block for Consistent Horizontal Card Alignment */}
        <div className="flex flex-col gap-2">
          <h3 className="line-clamp-2 min-h-[3rem] text-lg leading-snug font-extrabold tracking-tight text-slate-900">
            {listing.topic}
          </h3>
          <p className="line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-slate-600">
            {listing.description}
          </p>
        </div>

        {/* Uniform 2x2 Details Grid — Identical Alignment on Every Card */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl border border-slate-100 bg-slate-50/90 px-4 py-3 text-xs font-medium text-slate-600">
          <div className="flex min-w-0 items-center gap-2">
            <Clock size={14} className="shrink-0 text-indigo-500" />
            <span className="truncate whitespace-nowrap">
              {listing.durationMinutes} min • {listing.timeOfDay || "Flexible"}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Calendar size={14} className="shrink-0 text-indigo-500" />
            <span className="truncate whitespace-nowrap">
              {listing.preferredDate || "Flexible date"}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Languages size={14} className="shrink-0 text-indigo-500" />
            <span className="truncate whitespace-nowrap">{listing.preferredLanguage}</span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Hourglass size={14} className="shrink-0 text-indigo-500" />
            <span className="truncate whitespace-nowrap">{listing.urgency || "Flexible"}</span>
          </div>
        </div>
      </div>

      {/* Footer: Creator Info + Action Button Aligned Horizontally */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {listing.creator.avatarUrl ? (
            <img
              src={listing.creator.avatarUrl}
              alt={listing.creator.fullName}
              className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700">
              {getInitials(listing.creator.fullName)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-sm font-bold text-slate-900">
                {listing.creator.fullName}
              </span>
              {listing.creator.isVerifiedMentor && (
                <BadgeCheck
                  size={15}
                  className="shrink-0 text-indigo-600"
                  aria-label="Verified Mentor"
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-0.5 text-amber-600">
                <Star size={11} className="fill-amber-400 text-amber-400" />
                <span>{listing.creator.averageRating.toFixed(1)}</span>
              </span>
              <span>•</span>
              <span>{listing.creator.reputationScore} XP</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(listing.id)}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold whitespace-nowrap text-slate-700 transition hover:border-indigo-300 hover:bg-slate-50"
          >
            <Eye size={14} />
            <span>Details</span>
          </button>

          {isOwner ? (
            <span className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-[11px] font-bold whitespace-nowrap text-slate-600">
              Your Post
            </span>
          ) : (
            onActionClick &&
            listing.status === "open" && (
              <button
                type="button"
                onClick={() => onActionClick(listing)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap text-white shadow-xs transition ${
                  isLearn
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {isLearn ? <Handshake size={14} /> : <CalendarCheck size={14} />}
                <span>{isLearn ? "Offer to Teach" : "Book Session"}</span>
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
};
