import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const sessionIdParamSchema = z.object({
  id: z.string().uuid("Invalid session ID format")
});

export const proposalListingIdParamSchema = z.object({
  id: z.string().uuid("Invalid listing ID format")
});

export const bookSessionSchema = z.object({
  scheduledDate: z
    .string()
    .trim()
    .regex(ISO_DATE_REGEX, "Scheduled date must use YYYY-MM-DD format"),
  timeSlot: z.string().trim().max(50).optional().default("Flexible"),
  startTime: z.string().trim().regex(TIME_HH_MM_REGEX, "Start time must use HH:mm format"),
  durationMinutes: z.coerce.number().int().min(15).max(240),
  studentNote: z.string().trim().max(1000).optional().default("")
});

export const offerTeachSchema = z.object({
  scheduledDate: z
    .string()
    .trim()
    .regex(ISO_DATE_REGEX, "Scheduled date must use YYYY-MM-DD format"),
  timeSlot: z.string().trim().max(50).optional().default("Flexible"),
  startTime: z.string().trim().regex(TIME_HH_MM_REGEX, "Start time must use HH:mm format"),
  durationMinutes: z.coerce.number().int().min(15).max(240),
  note: z.string().trim().max(1000).optional().default("")
});

export const acceptSessionSchema = z.object({
  scheduledDate: z
    .string()
    .trim()
    .regex(ISO_DATE_REGEX, "Scheduled date must use YYYY-MM-DD format")
    .optional(),
  timeSlot: z.string().trim().max(50).optional(),
  startTime: z
    .string()
    .trim()
    .regex(TIME_HH_MM_REGEX, "Start time must use HH:mm format")
    .optional(),
  durationMinutes: z.coerce.number().int().min(15).max(240).optional(),
  note: z.string().trim().max(1000).optional()
});

export const rejectSessionSchema = z.object({
  reason: z.string().trim().min(3, "Please provide a reason for rejecting this request").max(500)
});

export const cancelSessionSchema = z.object({
  reason: z.string().trim().max(500).optional()
});

export const reactivateSessionSchema = z.object({
  mode: z.enum(["reopen_listing", "reschedule_session"]),
  scheduledDate: z
    .string()
    .trim()
    .regex(ISO_DATE_REGEX, "Scheduled date must use YYYY-MM-DD format")
    .optional(),
  timeSlot: z.string().trim().max(50).optional(),
  startTime: z
    .string()
    .trim()
    .regex(TIME_HH_MM_REGEX, "Start time must use HH:mm format")
    .optional(),
  durationMinutes: z.coerce.number().int().min(15).max(240).optional(),
  note: z.string().trim().max(1000).optional()
});

export const completeSessionSchema = z.object({
  sessionNotes: z.string().trim().max(4000).optional(),
  recordingUrl: z.string().trim().url("Recording URL must be a valid URL").max(500).optional()
});

export const updateSessionNotesSchema = z.object({
  sessionNotes: z.string().trim().max(4000)
});

export const submitSessionReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be at least 1").max(5, "Rating max is 5"),
  compliments: z.array(z.string().trim().min(1).max(60)).max(8).optional().default([]),
  comment: z.string().trim().max(1000).optional().default("")
});

export const reportSessionAbuseSchema = z.object({
  reason: z.string().trim().min(3, "Please select or enter a report reason").max(120),
  complaintDescription: z
    .string()
    .trim()
    .min(10, "Please describe what happened (at least 10 characters)")
    .max(2000)
});

export const assignAiInterviewSchema = z.object({
  topic: z.string().trim().min(2, "Please provide an interview topic").max(160),
  difficulty: z
    .enum(["Beginner", "Intermediate", "Job Interview Level", "Staff Architect"])
    .optional()
    .default("Job Interview Level"),
  durationMinutes: z.coerce
    .number()
    .int()
    .refine((value) => [15, 30, 45, 60].includes(value), "Duration must be 15, 30, 45, or 60 mins")
    .optional()
    .default(30),
  mentorNote: z.string().trim().max(1000).optional().default("")
});
