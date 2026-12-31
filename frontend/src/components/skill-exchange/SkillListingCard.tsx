import {
  BadgeCheck,
  Calendar,
  Clock,
  Eye,
  GraduationCap,
  HandHelping,
  Languages,
  Star,
} from "lucide-react";
import type { SkillListingItem } from "../../types/skill-listing.types";
import { getInitials } from "../../utils/format.utils";

interface SkillListingCardProps {
  listing: SkillListingItem;
  onViewDetails: (listingId: string) => void;
}

const LEVEL_BADGE_MAP: Record<SkillListingItem["level"], string> = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced: "bg-rose-50 text-rose-700 border-rose-200",
};

export const SkillListingCard = ({ listing, onViewDetails }: SkillListingCardProps) => {
  const isLearn = listing.type === "learn";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-col gap-3">
        {/* Top Row Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isLearn ? "bg-indigo-50 text-indigo-700" : "bg-purple-50 text-purple-700"
              }`}
            >
              {isLearn ? <HandHelping size={13} /> : <GraduationCap size={13} />}
              <span>{isLearn ? "Learning Request" : "Teaching Offer"}</span>
            </span>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
              {listing.category}
            </span>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
              LEVEL_BADGE_MAP[listing.level]
            }`}
          >
            {listing.level}
          </span>
        </div>

        {/* Topic & Description */}
        <div>
          <h3 className="line-clamp-2 text-base font-extrabold tracking-tight text-slate-900">
            {listing.topic}
          </h3>
          {listing.skillName && listing.skillName !== listing.topic && (
            <p className="mt-0.5 text-xs font-semibold text-indigo-600">{listing.skillName}</p>
          )}
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {listing.description}
          </p>
        </div>

        {/* Metadata Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium">
            <Clock size={13} className="text-slate-400" />
            <span>
              {listing.durationMinutes} min • {listing.timeOfDay || "Flexible"}
            </span>
          </span>

          {listing.preferredDate && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium">
              <Calendar size={13} className="text-slate-400" />
              <span>{listing.preferredDate}</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium">
            <Languages size={13} className="text-slate-400" />
            <span>{listing.preferredLanguage}</span>
          </span>
        </div>
      </div>

      {/* Footer: Creator & Price & View CTA */}
      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5">
        <div className="flex items-center justify-between gap-2">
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

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
              listing.pricingType === "free"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {listing.pricingType === "free" ? "Free" : `₹${listing.priceInr}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(listing.id)}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
        >
          <Eye size={14} />
          <span>View Details</span>
        </button>
      </div>
    </article>
  );
};
