import { AlertCircle, Loader2, Sparkles, Star, X } from "lucide-react";
import { useState } from "react";
import { SKILL_EXCHANGE_CREATED_EVENT } from "../../constants/skill-exchange.constants";
import { sessionBookingService } from "../../services/session-booking.service";
import type { BaseSessionItem, SubmittedReviewDetails } from "../../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";

interface SubmitReviewModalProps {
  session: BaseSessionItem;
  peer: SkillListingCreatorInfo;
  onClose: () => void;
  onSubmitted: (review: SubmittedReviewDetails) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Exceptional Mentorship!",
};

const COMPLIMENT_OPTIONS = [
  "Clear Explanations",
  "Deep Knowledge",
  "Patient & Punctual",
  "Actionable Code Advice",
  "Great Problem Solver",
  "Well Structured",
] as const;

export const SubmitReviewModal = ({
  session,
  peer,
  onClose,
  onSubmitted,
}: SubmitReviewModalProps) => {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedCompliments, setSelectedCompliments] = useState<string[]>([
    "Clear Explanations",
  ]);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayedRating = hoveredRating ?? rating;

  const toggleCompliment = (tag: string) => {
    setSelectedCompliments((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const review = await sessionBookingService.submitReview(session.id, {
        rating,
        compliments: selectedCompliments,
        comment: comment.trim(),
      });
      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onSubmitted(review);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to submit mentor review."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-review-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Star size={19} className="fill-amber-400 text-amber-500" />
            </div>
            <div>
              <h2
                id="submit-review-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                Rate &amp; Review {peer.fullName}
              </h2>
              <p className="text-xs text-slate-500">
                {session.topic} · {session.category}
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

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Mentor star rating">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= displayedRating;
                return (
                  <button
                    key={value}
                    type="button"
                    onMouseEnter={() => setHoveredRating(value)}
                    onMouseLeave={() => setHoveredRating(null)}
                    onClick={() => setRating(value)}
                    aria-label={`${value} Star${value > 1 ? "s" : ""}`}
                    className="cursor-pointer rounded-lg p-1 transition hover:scale-110"
                  >
                    <Star
                      size={28}
                      className={
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "fill-slate-100 text-slate-300"
                      }
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-bold text-slate-700">
              <span className="text-amber-600">{displayedRating}.0 / 5.0</span> —{" "}
              <span>{RATING_LABELS[displayedRating]}</span>
            </p>
          </div>

          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Sparkles size={13} className="text-amber-500" />
              <span>What went well? (Select compliments)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {COMPLIMENT_OPTIONS.map((tag) => {
                const selected = selectedCompliments.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleCompliment(tag)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="review-comment" className="mb-1.5 block text-xs font-bold text-slate-700">
              Write a review for {peer.fullName} (Optional)
            </label>
            <textarea
              id="review-comment"
              rows={3}
              maxLength={1000}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder={`Share how ${peer.fullName} helped you understand ${session.topic}...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Star size={15} className="fill-white text-white" />
              )}
              <span>Submit {rating}-Star Review</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
