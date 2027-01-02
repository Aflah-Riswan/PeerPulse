import { BadgeCheck, Bot, Calendar, Clock, FileText, Star } from "lucide-react";
import type { ReactNode } from "react";
import type { BaseSessionItem, SessionStatus } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { formatDate, getInitials } from "../../utils/format.utils";
import { getCancelledByLabel } from "../../utils/session.utils";

interface SessionCardProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  peerRoleLabel: string;
  viewerRole?: "student" | "mentor";
  onViewDetails?: () => void;
  onCardClick?: () => void;
  footerExtra?: ReactNode;
}

const STATUS_BADGE_CLASSES: Record<SessionStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  scheduled: "border-indigo-200 bg-indigo-50 text-indigo-700",
  live: "border-emerald-200 bg-emerald-50 text-emerald-700",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-slate-200 bg-slate-100 text-slate-600",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  disputed: "border-rose-200 bg-rose-50 text-rose-700",
};

export const SessionCard = ({
  session,
  peer,
  peerRoleLabel,
  viewerRole,
  onViewDetails,
  onCardClick,
  footerExtra,
}: SessionCardProps) => {
  const timeRange =
    session.startTime && session.endTime
      ? `${session.startTime} - ${session.endTime}`
      : session.timeSlot;
  const cancelledByLabel = getCancelledByLabel(session, peer, viewerRole);

  return (
    <article
      onClick={onCardClick}
      className={`flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm ${
        onCardClick ? "cursor-pointer hover:border-indigo-300" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          <Calendar size={14} className="text-indigo-500" />
          <span>{session.scheduledDate ? formatDate(session.scheduledDate) : "Flexible"}</span>
          {timeRange && <span>· {timeRange}</span>}
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
            <Clock size={11} />
            {session.durationMinutes}m
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
              session.pricingType === "free"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {session.pricingType === "free" ? "Free" : `₹${session.feeAmountInr}`}
          </span>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              cancelledByLabel ? "" : "capitalize"
            } ${STATUS_BADGE_CLASSES[session.status]}`}
          >
            {cancelledByLabel ?? session.status}
          </span>
        </div>
      </div>

      <div className="flex items-start gap-3.5">
        {peer.avatarUrl ? (
          <img
            src={peer.avatarUrl}
            alt={peer.fullName}
            className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">
            {getInitials(peer.fullName)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-900">{peer.fullName}</span>
            {peer.isVerifiedMentor && (
              <BadgeCheck size={15} className="text-indigo-600" aria-label="Verified Mentor" />
            )}
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {peerRoleLabel}
            </span>
            {peer.averageRating > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                {peer.averageRating.toFixed(1)}
              </span>
            )}
          </div>

          <h4 className="mt-1 text-base font-extrabold text-slate-900">{session.topic}</h4>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-[11px] font-bold text-indigo-700">
              {session.category}
            </span>
            {session.review && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <Star size={11} className="fill-amber-400 text-amber-400" />
                {session.review.rating.toFixed(1)} Student Review
              </span>
            )}
            {session.mentorReview && (
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                <Star size={11} className="fill-purple-400 text-purple-500" />
                {session.mentorReview.rating.toFixed(1)} Mentor Eval
              </span>
            )}
            {session.assignedAiTopics?.map((ai) => (
              <span
                key={`${ai.topic}-${ai.assignedAt ?? ""}`}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700"
              >
                <Bot size={11} />
                <span>
                  AI: {ai.topic}
                  {ai.difficulty ? ` (${ai.difficulty}` : ""}
                  {ai.durationMinutes ? ` · ${ai.durationMinutes}m)` : ai.difficulty ? ")" : ""}
                </span>
              </span>
            ))}
          </div>

          {session.studentNote && (
            <p className="mt-2.5 line-clamp-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <strong>Note:</strong> {session.studentNote}
            </p>
          )}

          {session.review?.comment && (
            <blockquote className="mt-2.5 rounded-xl border border-amber-100 bg-amber-50/50 px-3 py-2 text-xs italic text-slate-700">
              <strong>Student Review:</strong> "{session.review.comment}"
            </blockquote>
          )}

          {session.mentorReview?.comment && (
            <blockquote className="mt-2.5 rounded-xl border border-purple-100 bg-purple-50/50 px-3 py-2 text-xs italic text-slate-700">
              <strong>Mentor Feedback:</strong> "{session.mentorReview.comment}"
            </blockquote>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {onViewDetails ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onViewDetails();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <FileText size={14} />
            <span>{session.sessionNotes ? "View Notes & Details" : "View Details"}</span>
          </button>
        ) : (
          <span />
        )}

        <div onClick={(event) => event.stopPropagation()}>{footerExtra}</div>
      </div>
    </article>
  );
};
