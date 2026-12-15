import {
  Award,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Globe,
  Mail,
  Pencil,
  Presentation,
  Share2,
  Sparkles,
  Star,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { LANGUAGE_OPTIONS } from "../../../constants/profile.constants";
import type { UserProfileDto } from "../../../types/user-profile.types";
import { formatDate, getInitials } from "../../../utils/format.utils";

interface ProfileHeroCardProps {
  profile: UserProfileDto;
  onEditClick: () => void;
}

const getLanguageLabel = (code: string): string => {
  const found = LANGUAGE_OPTIONS.find((lang) => lang.value === code);
  return found ? found.label : code;
};

export const ProfileHeroCard = ({
  profile,
  onEditClick,
}: ProfileHeroCardProps) => {
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const avatarUrl = profile.avatarUrl.trim();
  const showAvatar = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;
  const skills = profile.highlightedSkills ?? [];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="flex flex-col gap-6 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        {/* Left: Avatar & Identity */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0">
            {showAvatar ? (
              <img
                src={avatarUrl}
                alt={profile.fullName}
                onError={() => setFailedAvatarUrl(avatarUrl)}
                className="h-24 w-24 rounded-full border-4 border-indigo-100 object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-indigo-100 bg-gradient-to-br from-indigo-500 to-purple-500 text-2xl font-extrabold text-white shadow-sm">
                {getInitials(profile.fullName)}
              </div>
            )}
            <span
              title="Active"
              className="absolute right-1 bottom-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                {profile.fullName}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                {profile.roles}
              </span>

              {profile.isVerifiedMentor && (
                <span
                  title="Verified based on approved credentials"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700"
                >
                  <BadgeCheck size={14} />
                  <span>Verified Mentor</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                <Star size={13} />
                <span>
                  {profile.averageRating.toFixed(1)} ★ ({profile.totalReviewsCount}{" "}
                  {profile.totalReviewsCount === 1 ? "Review" : "Reviews"})
                </span>
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                <Award size={13} />
                <span>{profile.reputationScore} Rep</span>
              </span>
            </div>

            {profile.tagline ? (
              <p className="text-sm font-semibold text-slate-600 sm:text-base">
                {profile.tagline}
              </p>
            ) : (
              <p className="text-sm font-medium text-slate-400 italic">
                Add a tagline in Edit Profile to introduce yourself.
              </p>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditClick}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:from-indigo-600 hover:to-indigo-700"
          >
            <Pencil size={15} />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? <Check size={15} className="text-emerald-600" /> : <Share2 size={15} />}
            <span>{copied ? "Copied!" : "Share"}</span>
          </button>
        </div>
      </div>

      {/* Bio */}
      {profile.bio ? (
        <p className="max-w-4xl text-sm leading-relaxed whitespace-pre-line text-slate-600 sm:text-[0.95rem]">
          {profile.bio}
        </p>
      ) : (
        <p className="text-sm text-slate-400 italic">
          No bio added yet. Share your experience and what you&apos;re learning or
          mentoring.
        </p>
      )}

      {/* Metadata Pills */}
      <div className="flex flex-wrap gap-2.5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Mail size={14} className="text-indigo-500" />
          <span>{profile.email}</span>
          {profile.emailVerified && (
            <CheckCircle2
              size={13}
              className="text-emerald-500"
              aria-label="Email verified"
            />
          )}
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Globe size={14} className="text-indigo-500" />
          <span>{getLanguageLabel(profile.preferredLanguage)}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Presentation size={14} className="text-emerald-500" />
          <span>
            {profile.sessionsCompleted}{" "}
            {profile.sessionsCompleted === 1 ? "Session" : "Sessions"} Completed
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <UserCheck size={14} className="text-sky-500" />
          <span>{profile.attendanceRate}% Attendance</span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Calendar size={14} className="text-purple-500" />
          <span>Member since {formatDate(profile.createdAt)}</span>
        </div>
      </div>

      {/* Highlighted Skills Block */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <Sparkles size={16} className="text-indigo-500" />
            <span className="text-sm font-bold text-slate-800">
              Highlighted Skills &amp; Domain Expertise
            </span>
          </div>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
            {skills.length} {skills.length === 1 ? "Skill" : "Skills"}
          </span>
        </div>

        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs font-medium text-slate-400">
            No skills highlighted yet. Switch to Edit Profile &amp; Settings to add
            your skills.
          </p>
        )}
      </div>
    </section>
  );
};
