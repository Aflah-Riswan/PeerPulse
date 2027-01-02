import { AlertCircle, Bot, Loader2, Send, Timer, X } from "lucide-react";
import { useState } from "react";
import { sessionBookingService } from "../../services/session-booking.service";
import type {
  AiInterviewDifficulty,
  BaseSessionItem,
  SessionProposalDetails,
} from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";

interface AssignAiInterviewModalProps {
  session: BaseSessionItem;
  student: SkillListingCreatorInfo;
  onClose: () => void;
  onAssigned: (updated: SessionProposalDetails) => void;
}

const DIFFICULTY_OPTIONS: ReadonlyArray<{
  value: AiInterviewDifficulty;
  label: string;
  badge: string;
  description: string;
}> = [
  {
    value: "Beginner",
    label: "Beginner",
    badge: "Junior",
    description: "Core fundamentals and foundational concepts.",
  },
  {
    value: "Intermediate",
    label: "Intermediate",
    badge: "Mid-Level",
    description: "Practical design patterns and async debugging.",
  },
  {
    value: "Job Interview Level",
    label: "Job Interview",
    badge: "Recommended",
    description: "Edge cases, trade-offs, and technical depth.",
  },
  {
    value: "Staff Architect",
    label: "Staff Architect",
    badge: "Lead",
    description: "System scaling, latency trade-offs, and internals.",
  },
];

const DURATION_OPTIONS = [
  { value: 15, label: "15m", sub: "3 Questions" },
  { value: 30, label: "30m", sub: "5 Questions" },
  { value: 45, label: "45m", sub: "Deep Dive" },
] as const;

export const AssignAiInterviewModal = ({
  session,
  student,
  onClose,
  onAssigned,
}: AssignAiInterviewModalProps) => {
  const [topic, setTopic] = useState(session.topic);
  const [difficulty, setDifficulty] = useState<AiInterviewDifficulty>("Job Interview Level");
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [mentorNote, setMentorNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const topicSuggestions = Array.from(
    new Set([
      session.topic,
      `${session.category} Core Concepts`,
      `${session.topic} System Design`,
      `${session.topic} Edge Cases`,
    ]),
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (topic.trim().length < 2) {
      setError("Please enter an interview topic.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await sessionBookingService.assignAiInterview(session.id, {
        topic: topic.trim(),
        difficulty,
        durationMinutes,
        mentorNote: mentorNote.trim() || undefined,
      });
      onAssigned(updated);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to assign AI interview."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-ai-interview-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bot size={20} />
            </div>
            <div>
              <h2 id="assign-ai-interview-title" className="text-base font-extrabold text-slate-900">
                Assign AI Mock Interview
              </h2>
              <p className="text-xs text-slate-500">
                Target student: <strong>{student.fullName}</strong> · {session.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="flex flex-col gap-5 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="ai-topic-input" className="mb-1.5 block text-xs font-bold text-slate-700">
              Interview Topic *
            </label>
            <input
              id="ai-topic-input"
              type="text"
              maxLength={160}
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {topicSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTopic(chip)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    topic === chip
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold text-slate-700">Target Difficulty *</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DIFFICULTY_OPTIONS.map((option) => {
                const selected = difficulty === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDifficulty(option.value)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{option.label}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {option.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{option.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold text-slate-700">Interview Duration *</span>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((option) => {
                const selected = durationMinutes === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDurationMinutes(option.value)}
                    className={`flex cursor-pointer flex-col items-center rounded-xl border px-3 py-2.5 transition ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                      <Timer size={13} />
                      {option.label}
                    </span>
                    <span className="text-[10px] text-slate-500">{option.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="ai-mentor-note" className="mb-1.5 block text-xs font-bold text-slate-700">
              Mentor Directives for AI Examiner (Optional)
            </label>
            <textarea
              id="ai-mentor-note"
              rows={2}
              maxLength={1000}
              value={mentorNote}
              onChange={(event) => setMentorNote(event.target.value)}
              placeholder={`e.g. Test ${student.fullName} on real-world edge cases discussed in this session...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-800">
            AI evaluation settings are saved to this session now and will sync into the AI
            Interview service once activated next week.
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={14} />}
              <span>Assign AI Interview</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
