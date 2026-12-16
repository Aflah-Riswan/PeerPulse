import { PlusCircle, Sparkles, Tag, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import {
  PROFILE_LIMITS,
  SUGGESTED_SKILLS,
} from "../../../constants/profile.constants";

interface HighlightedSkillsManagerProps {
  skills: string[];
  onChange: (skills: string[]) => void;
  error?: string;
}

export const HighlightedSkillsManager = ({
  skills,
  onChange,
  error,
}: HighlightedSkillsManagerProps) => {
  const [skillInput, setSkillInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const addSkill = (rawSkill: string) => {
    const trimmed = rawSkill.trim();
    if (!trimmed) return;

    if (trimmed.length > PROFILE_LIMITS.SKILL_MAX_LENGTH) {
      setLocalError(
        `Each skill must be at most ${PROFILE_LIMITS.SKILL_MAX_LENGTH} characters.`,
      );
      return;
    }

    if (skills.length >= PROFILE_LIMITS.MAX_SKILLS) {
      setLocalError(
        `You can highlight at most ${PROFILE_LIMITS.MAX_SKILLS} skills.`,
      );
      return;
    }

    const alreadyAdded = skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase(),
    );
    if (alreadyAdded) {
      setLocalError("That skill is already added.");
      return;
    }

    onChange([...skills, trimmed]);
    setSkillInput("");
    setLocalError(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill(skillInput);
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    onChange(skills.filter((skill) => skill !== skillToRemove));
    setLocalError(null);
  };

  const displayError = localError ?? error;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="inputSkillTag"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800"
        >
          <Sparkles size={15} className="text-indigo-500" />
          <span>Highlighted Skills &amp; Domain Expertise</span>
        </label>
        <p className="text-xs text-slate-500">
          Add up to {PROFILE_LIMITS.MAX_SKILLS} skills you specialize in to showcase
          on your profile.
        </p>
      </div>

      {/* Input row */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex flex-1 items-center">
          <Tag
            size={15}
            className="pointer-events-none absolute left-3.5 text-slate-400"
          />
          <input
            type="text"
            id="inputSkillTag"
            value={skillInput}
            onChange={(e) => {
              setSkillInput(e.target.value);
              if (localError) setLocalError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a skill (e.g. TypeScript) and press Enter..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>
        <button
          type="button"
          onClick={() => addSkill(skillInput)}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-600"
        >
          <PlusCircle size={16} />
          <span>Add Skill</span>
        </button>
      </div>

      {displayError && (
        <p className="text-xs font-medium text-rose-600">{displayError}</p>
      )}

      {/* Quick Suggestions */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-slate-500">Quick Suggestions:</span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_SKILLS.map((skill) => {
            const isSelected = skills.some(
              (s) => s.toLowerCase() === skill.toLowerCase(),
            );
            return (
              <button
                key={skill}
                type="button"
                disabled={isSelected}
                onClick={() => addSkill(skill)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isSelected ? skill : `+ ${skill}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Highlighted Skills */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs font-bold">
          <span className="text-slate-700">Active Highlighted Skills:</span>
          <span className="text-indigo-600">
            {skills.length}/{PROFILE_LIMITS.MAX_SKILLS} selected
          </span>
        </div>
        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="cursor-pointer rounded-full p-0.5 text-indigo-500 transition hover:bg-indigo-200 hover:text-indigo-900"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No skills selected yet.</p>
        )}
      </div>
    </div>
  );
};
