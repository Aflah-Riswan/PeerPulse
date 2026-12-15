import { Monitor, Moon, Sun, Upload, UserCircle } from "lucide-react";
import { useState } from "react";
import {
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import {
  LANGUAGE_OPTIONS,
  PROFILE_LIMITS,
  THEME_OPTIONS,
} from "../../../constants/profile.constants";
import type { ThemePreferences } from "../../../types/user-profile.types";
import { getInitials } from "../../../utils/format.utils";
import type { UpdateProfileFormData } from "../../../validators/profile.validators";
import { HighlightedSkillsManager } from "./HighlightedSkillsManager";

interface BasicInfoSectionProps {
  register: UseFormRegister<UpdateProfileFormData>;
  errors: FieldErrors<UpdateProfileFormData>;
  control: Control<UpdateProfileFormData>;
  setValue: UseFormSetValue<UpdateProfileFormData>;
  initialLanguage: string;
  onFieldInteract: () => void;
}

const renderThemeIcon = (theme: ThemePreferences) => {
  switch (theme) {
    case "light":
      return <Sun size={16} />;
    case "dark":
      return <Moon size={16} />;
    case "system":
      return <Monitor size={16} />;
  }
};

export const BasicInfoSection = ({
  register,
  errors,
  control,
  setValue,
  initialLanguage,
  onFieldInteract,
}: BasicInfoSectionProps) => {
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const fullName = useWatch({ control, name: "fullName" });
  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const tagline = useWatch({ control, name: "tagline" });
  const bio = useWatch({ control, name: "bio" });
  const skills = useWatch({ control, name: "highlightedSkills" });
  const selectedTheme = useWatch({ control, name: "preferences.theme" });

  const trimmedAvatarUrl = avatarUrl.trim();
  const canShowPreview =
    /^https?:\/\//i.test(trimmedAvatarUrl) &&
    failedPreviewUrl !== trimmedAvatarUrl;

  const hasCustomLanguage = !LANGUAGE_OPTIONS.some(
    (opt) => opt.value === initialLanguage,
  );

  return (
    <section className="flex flex-col gap-6 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
        <UserCircle size={22} className="text-indigo-500" />
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          Section 1: Basic Information
        </h2>
      </div>

      {/* Avatar Preview + URL */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 shrink-0">
          {canShowPreview ? (
            <img
              src={trimmedAvatarUrl}
              alt="Avatar preview"
              onError={() => setFailedPreviewUrl(trimmedAvatarUrl)}
              className="h-20 w-20 rounded-full border-4 border-indigo-100 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-indigo-100 bg-gradient-to-br from-indigo-500 to-purple-500 text-xl font-extrabold text-white shadow-sm">
              {getInitials(fullName)}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <label
            htmlFor="inputAvatarUrl"
            className="text-sm font-semibold text-slate-700"
          >
            Avatar URL
          </label>
          <input
            type="url"
            id="inputAvatarUrl"
            {...register("avatarUrl")}
            onFocus={onFieldInteract}
            placeholder="https://example.com/avatar.png (leave blank to clear)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          />
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Upload size={13} className="text-slate-400" />
            Direct image file upload will be added once storage is configured.
          </p>
          {errors.avatarUrl && (
            <p className="text-xs font-medium text-rose-600">
              {errors.avatarUrl.message}
            </p>
          )}
        </div>
      </div>

      {/* Text Inputs Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inputFullName"
            className="text-sm font-semibold text-slate-700"
          >
            Full Name *
          </label>
          <input
            type="text"
            id="inputFullName"
            {...register("fullName")}
            onFocus={onFieldInteract}
            placeholder="Your full name"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          />
          {errors.fullName && (
            <p className="text-xs font-medium text-rose-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inputPreferredLanguage"
            className="text-sm font-semibold text-slate-700"
          >
            Preferred Language
          </label>
          <select
            id="inputPreferredLanguage"
            {...register("preferredLanguage")}
            onFocus={onFieldInteract}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          >
            {hasCustomLanguage && (
              <option value={initialLanguage}>{initialLanguage}</option>
            )}
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          {errors.preferredLanguage && (
            <p className="text-xs font-medium text-rose-600">
              {errors.preferredLanguage.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="inputTagline"
              className="text-sm font-semibold text-slate-700"
            >
              Tagline / Professional Headline
            </label>
            <span className="text-xs text-slate-400">
              {tagline.length}/{PROFILE_LIMITS.TAGLINE_MAX}
            </span>
          </div>
          <input
            type="text"
            id="inputTagline"
            {...register("tagline")}
            onFocus={onFieldInteract}
            placeholder="e.g., Full-stack developer mentoring React & Node.js"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
          />
          {errors.tagline && (
            <p className="text-xs font-medium text-rose-600">
              {errors.tagline.message}
            </p>
          )}
        </div>
      </div>

      {/* Bio */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="inputBio"
            className="text-sm font-semibold text-slate-700"
          >
            Bio / Description (&ldquo;About Me&rdquo;)
          </label>
          <span className="text-xs text-slate-400">
            {bio.length}/{PROFILE_LIMITS.BIO_MAX}
          </span>
        </div>
        <textarea
          id="inputBio"
          rows={4}
          {...register("bio")}
          onFocus={onFieldInteract}
          placeholder="Tell the peer community about your experience, learning journey, and mentoring topics..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
        />
        {errors.bio && (
          <p className="text-xs font-medium text-rose-600">{errors.bio.message}</p>
        )}
      </div>

      {/* Highlighted Skills Manager */}
      <HighlightedSkillsManager
        skills={skills}
        error={errors.highlightedSkills?.message}
        onChange={(nextSkills) => {
          onFieldInteract();
          setValue("highlightedSkills", nextSkills, {
            shouldDirty: true,
            shouldValidate: true,
          });
        }}
      />

      {/* Theme Preference */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-slate-700">
          Theme Preference
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const isSelected = selectedTheme === option.value;
            return (
              <label
                key={option.value}
                onClick={onFieldInteract}
                className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3.5 transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                    : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <input
                  type="radio"
                  value={option.value}
                  {...register("preferences.theme")}
                  className="sr-only"
                />
                <span
                  className={`inline-flex items-center gap-2 text-sm font-bold ${
                    isSelected ? "text-indigo-700" : "text-slate-700"
                  }`}
                >
                  {renderThemeIcon(option.value)}
                  {option.label}
                </span>
                <span className="text-xs text-slate-500">
                  {option.description}
                </span>
              </label>
            );
          })}
        </div>
        {errors.preferences?.theme && (
          <p className="text-xs font-medium text-rose-600">
            {errors.preferences.theme.message}
          </p>
        )}
      </div>
    </section>
  );
};
