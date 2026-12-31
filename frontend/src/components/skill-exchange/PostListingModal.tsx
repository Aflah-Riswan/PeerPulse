import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeftRight, Loader2, Plus, Send, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  DURATION_OPTIONS,
  EXCHANGE_LANGUAGE_OPTIONS,
  INR_PRESETS,
  SKILL_CATEGORIES_UPDATED_EVENT,
  SKILL_EXCHANGE_CREATED_EVENT,
  SKILL_LEVEL_OPTIONS,
  TIME_OF_DAY_OPTIONS,
  URGENCY_OPTIONS,
} from "../../constants/skill-exchange.constants";
import { useSkillCategories } from "../../hooks/useSkillCategories";
import { myLearningsService } from "../../services/my-learnings.service";
import { myTeachingsService } from "../../services/my-teachings.service";
import { skillCategoryService } from "../../services/skill-category.service";
import { skillListingService } from "../../services/skill-listing.service";
import type { SkillListingItem, SkillListingType } from "../../types/skill-listing.types";
import { getErrorMessage } from "../../utils/error.utils";
import {
  createSkillListingFormSchema,
  type CreateSkillListingFormData,
} from "../../validators/skill-listing.validators";

interface PostListingModalProps {
  initialType?: SkillListingType;
  editingListing?: SkillListingItem | null;
  onClose: () => void;
  onCreated?: (listing: SkillListingItem) => void;
  onUpdated?: (listing: SkillListingItem) => void;
}

export const PostListingModal = ({
  initialType = "learn",
  editingListing = null,
  onClose,
  onCreated,
  onUpdated,
}: PostListingModalProps) => {
  const isEditing = Boolean(editingListing);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);

  const { categories, isLoading: isLoadingCategories } = useSkillCategories();
  const showCustomInput =
    isCustomCategoryMode || (!isEditing && !isLoadingCategories && categories.length === 0);

  const selectCategories = useMemo(() => {
    if (!editingListing?.category) {
      return categories;
    }
    const alreadyExists = categories.some(
      (item) => item.name.toLowerCase() === editingListing.category.toLowerCase(),
    );
    if (alreadyExists) {
      return categories;
    }
    return [
      {
        id: "existing-category",
        name: editingListing.category,
        slug: editingListing.category.toLowerCase().replace(/\s+/g, "-"),
        description: "",
        createdBy: editingListing.userId,
        createdByRole: "user",
        status: "active" as const,
        createdAt: editingListing.createdAt,
        updatedAt: editingListing.updatedAt,
      },
      ...categories,
    ];
  }, [categories, editingListing]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateSkillListingFormData>({
    resolver: zodResolver(createSkillListingFormSchema),
    defaultValues: {
      listingType: editingListing?.type ?? initialType,
      topic: editingListing?.topic ?? "",
      category: editingListing?.category ?? "",
      level: editingListing?.level ?? "intermediate",
      description: editingListing?.description ?? "",
      pricingType: editingListing?.pricingType ?? "free",
      priceInr: editingListing?.priceInr ?? 0,
      urgency: editingListing?.urgency || "Flexible",
      preferredDate: editingListing?.preferredDate ?? "",
      deadlineDate: editingListing?.deadlineDate ?? "",
      timeOfDay: editingListing?.timeOfDay || "Evening",
      targetTime: editingListing?.targetTime ?? "",
      durationMinutes: editingListing?.durationMinutes ?? 60,
      preferredLanguage: editingListing?.preferredLanguage || "English",
      secondaryLanguage: editingListing?.secondaryLanguage || "None",
    },
  });

  useEffect(() => {
    if (!editingListing) return;
    reset({
      listingType: editingListing.type,
      topic: editingListing.topic,
      category: editingListing.category,
      level: editingListing.level,
      description: editingListing.description,
      pricingType: editingListing.pricingType,
      priceInr: editingListing.priceInr,
      urgency: editingListing.urgency || "Flexible",
      preferredDate: editingListing.preferredDate,
      deadlineDate: editingListing.deadlineDate,
      timeOfDay: editingListing.timeOfDay || "Evening",
      targetTime: editingListing.targetTime,
      durationMinutes: editingListing.durationMinutes,
      preferredLanguage: editingListing.preferredLanguage || "English",
      secondaryLanguage: editingListing.secondaryLanguage || "None",
    });
  }, [editingListing, reset]);

  const [listingType, pricingType, priceInr] = useWatch({
    control,
    name: ["listingType", "pricingType", "priceInr"],
  });

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15";
  const labelClass = "mb-1.5 block text-xs font-bold text-slate-700";
  const errorClass = "mt-1 text-xs font-medium text-rose-600";

  const handleToggleCustomCategory = () => {
    setIsCustomCategoryMode((prev) => {
      const next = !prev;
      setValue("category", "", { shouldValidate: false });
      return next;
    });
  };

  const onSubmit = async (formData: CreateSkillListingFormData) => {
    setServerError(null);

    try {
      let chosenCategory = formData.category.trim();
      if (showCustomInput) {
        const savedCategory = await skillCategoryService.createCategory({
          name: chosenCategory,
          description: "",
        });
        chosenCategory = savedCategory.name;
        window.dispatchEvent(new CustomEvent(SKILL_CATEGORIES_UPDATED_EVENT));
      }

      const payload = {
        topic: formData.topic,
        category: chosenCategory,
        level: formData.level,
        description: formData.description,
        pricingType: formData.pricingType,
        priceInr: formData.pricingType === "free" ? 0 : formData.priceInr,
        urgency: formData.urgency,
        preferredDate: formData.preferredDate,
        deadlineDate: formData.deadlineDate,
        timeOfDay: formData.timeOfDay,
        targetTime: formData.targetTime,
        durationMinutes: formData.durationMinutes,
        preferredLanguage: formData.preferredLanguage,
        secondaryLanguage: formData.secondaryLanguage,
      };

      if (editingListing) {
        const updated =
          editingListing.type === "learn"
            ? await myLearningsService.updateRequest(editingListing.id, payload)
            : await myTeachingsService.updateOffer(editingListing.id, payload);

        window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
        onUpdated?.(updated);
        onClose();
        return;
      }

      const created =
        formData.listingType === "learn"
          ? await skillListingService.createLearningRequest(payload)
          : await skillListingService.createTeachingRequest(payload);

      window.dispatchEvent(new CustomEvent(SKILL_EXCHANGE_CREATED_EVENT));
      onCreated?.(created);
      onClose();
    } catch (error) {
      setServerError(
        getErrorMessage(
          error,
          editingListing ? "Failed to update listing." : "Failed to post skill listing.",
        ),
      );
    }
  };

  const modalTitle = isEditing
    ? editingListing?.type === "learn"
      ? "Edit Learning Request"
      : "Edit Teaching Offer"
    : "Post to Skill Exchange";
  const modalSubtitle = isEditing
    ? "Update your topic, schedule, or pricing details"
    : "Create a 1-on-1 learning request or teaching offer";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-listing-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ArrowLeftRight size={19} />
            </div>
            <div>
              <h2 id="post-listing-modal-title" className="text-base font-extrabold text-slate-900">
                {modalTitle}
              </h2>
              <p className="text-xs text-slate-500">{modalSubtitle}</p>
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

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
            {serverError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={16} className="shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Mode Switch */}
            {!isEditing && (
              <div>
                <span className={labelClass}>I am creating *</span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      listingType === "learn"
                        ? "border-indigo-500 bg-indigo-50/70 text-indigo-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <input
                      type="radio"
                      value="learn"
                      {...register("listingType")}
                      className="accent-indigo-600"
                    />
                    <span>Learning Request (Ask to Learn)</span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      listingType === "teach"
                        ? "border-indigo-500 bg-indigo-50/70 text-indigo-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <input
                      type="radio"
                      value="teach"
                      {...register("listingType")}
                      className="accent-indigo-600"
                    />
                    <span>Teaching Offer (Offer to Teach)</span>
                  </label>
                </div>
              </div>
            )}

            {/* Topic */}
            <div>
              <label htmlFor="listing-topic" className={labelClass}>
                Topic Title *
              </label>
              <input
                id="listing-topic"
                type="text"
                placeholder="e.g. Redis Distributed Caching"
                className={inputClass}
                {...register("topic")}
              />
              {errors.topic && <p className={errorClass}>{errors.topic.message}</p>}
            </div>

            {/* Dynamic Category (Admin-created list + User custom create fallback) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor={showCustomInput ? "listing-category-custom" : "listing-category-select"}
                  className="text-xs font-bold text-slate-700"
                >
                  Category *
                </label>
                {categories.length > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleCustomCategory}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
                  >
                    {showCustomInput ? (
                      <span>Choose existing category</span>
                    ) : (
                      <>
                        <Plus size={13} />
                        <span>Create new category</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {showCustomInput ? (
                <div>
                  <input
                    id="listing-category-custom"
                    type="text"
                    placeholder={
                      categories.length === 0
                        ? "No admin categories yet — enter a new category (e.g. React)"
                        : "Enter new category name (e.g. GraphQL, Rust)"
                    }
                    className={inputClass}
                    {...register("category")}
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    This new category will be saved so other learners can choose it too.
                  </p>
                </div>
              ) : (
                <select
                  id="listing-category-select"
                  className={inputClass}
                  disabled={isLoadingCategories}
                  {...register("category")}
                  onChange={(event) => {
                    if (event.target.value === "__create_new__") {
                      setIsCustomCategoryMode(true);
                      setValue("category", "", { shouldValidate: false });
                      return;
                    }
                    setValue("category", event.target.value, { shouldValidate: true });
                  }}
                >
                  <option value="">
                    {isLoadingCategories ? "Loading categories..." : "-- Select a category --"}
                  </option>
                  {selectCategories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                  <option value="__create_new__">+ Create new category...</option>
                </select>
              )}
              {errors.category && <p className={errorClass}>{errors.category.message}</p>}
            </div>

            {/* Level & Urgency */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-level" className={labelClass}>
                  Target Level *
                </label>
                <select id="listing-level" className={inputClass} {...register("level")}>
                  {SKILL_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="listing-urgency" className={labelClass}>
                  Urgency
                </label>
                <select id="listing-urgency" className={inputClass} {...register("urgency")}>
                  {URGENCY_OPTIONS.map((urgency) => (
                    <option key={urgency} value={urgency}>
                      {urgency}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-preferred-date" className={labelClass}>
                  Preferred Date
                </label>
                <input
                  id="listing-preferred-date"
                  type="date"
                  className={inputClass}
                  {...register("preferredDate")}
                />
                {errors.preferredDate && (
                  <p className={errorClass}>{errors.preferredDate.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="listing-deadline-date" className={labelClass}>
                  Deadline Date
                </label>
                <input
                  id="listing-deadline-date"
                  type="date"
                  className={inputClass}
                  {...register("deadlineDate")}
                />
                {errors.deadlineDate && <p className={errorClass}>{errors.deadlineDate.message}</p>}
              </div>
            </div>

            {/* Schedule Time & Duration */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="listing-time-of-day" className={labelClass}>
                  Time of Day
                </label>
                <select id="listing-time-of-day" className={inputClass} {...register("timeOfDay")}>
                  {TIME_OF_DAY_OPTIONS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="listing-target-time" className={labelClass}>
                  Target Time
                </label>
                <input
                  id="listing-target-time"
                  type="time"
                  className={inputClass}
                  {...register("targetTime")}
                />
              </div>

              <div>
                <label htmlFor="listing-duration" className={labelClass}>
                  Duration
                </label>
                <select
                  id="listing-duration"
                  className={inputClass}
                  {...register("durationMinutes", { valueAsNumber: true })}
                >
                  {DURATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.durationMinutes && (
                  <p className={errorClass}>{errors.durationMinutes.message}</p>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div>
              <span className={labelClass}>Session Pricing *</span>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                    pricingType === "free"
                      ? "border-emerald-500 bg-emerald-50/70 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <input
                    type="radio"
                    value="free"
                    {...register("pricingType")}
                    onChange={() => {
                      setValue("pricingType", "free");
                      setValue("priceInr", 0);
                    }}
                    className="accent-emerald-600"
                  />
                  <span>Free (Community)</span>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                    pricingType === "paid"
                      ? "border-amber-500 bg-amber-50/70 text-amber-800"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <input
                    type="radio"
                    value="paid"
                    {...register("pricingType")}
                    onChange={() => {
                      setValue("pricingType", "paid");
                      if (priceInr < 1) {
                        setValue("priceInr", 500, { shouldValidate: true });
                      }
                    }}
                    className="accent-amber-600"
                  />
                  <span>Paid (INR)</span>
                </label>
              </div>

              {pricingType === "paid" && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <label htmlFor="listing-price-inr" className={labelClass}>
                    Session Fee / Bounty (INR) *
                  </label>
                  <input
                    id="listing-price-inr"
                    type="number"
                    min={1}
                    max={100000}
                    className={inputClass}
                    {...register("priceInr", { valueAsNumber: true })}
                  />
                  {errors.priceInr && <p className={errorClass}>{errors.priceInr.message}</p>}

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500">Presets:</span>
                    {INR_PRESETS.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setValue("priceInr", amount, { shouldValidate: true })}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition ${
                          priceInr === amount
                            ? "border-amber-500 bg-amber-100 text-amber-800"
                            : "border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                        }`}
                      >
                        ₹{amount}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Languages */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-pref-lang" className={labelClass}>
                  Preferred Language *
                </label>
                <select
                  id="listing-pref-lang"
                  className={inputClass}
                  {...register("preferredLanguage")}
                >
                  {EXCHANGE_LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="listing-sec-lang" className={labelClass}>
                  Secondary Language
                </label>
                <select
                  id="listing-sec-lang"
                  className={inputClass}
                  {...register("secondaryLanguage")}
                >
                  <option value="None">None</option>
                  {EXCHANGE_LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="listing-description" className={labelClass}>
                Detailed Description &amp; Objectives *
              </label>
              <textarea
                id="listing-description"
                rows={4}
                placeholder="Describe your exact learning goals or teaching plan..."
                className={inputClass}
                {...register("description")}
              />
              {errors.description && <p className={errorClass}>{errors.description.message}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
              <span>
                {isEditing
                  ? "Save Changes"
                  : listingType === "learn"
                    ? "Post Learning Request"
                    : "Post Teaching Offer"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
