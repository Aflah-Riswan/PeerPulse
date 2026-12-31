import { randomUUID } from "node:crypto";
import type {
  SessionInitiator,
  SkillListingType
} from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import type { SessionProposalDetails } from "../../types/session-booking.types.js";

const RESTRICTED_MODERATION_STATUSES = new Set(["suspended", "banned"]);
const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const computeEndTime = (startTime: string, durationMinutes: number): string => {
  const match = TIME_HH_MM_REGEX.exec(startTime.trim());
  if (!match) {
    throw new AppError("Start time must use valid HH:mm format", 400);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const endTotalMinutes = hours * 60 + minutes + durationMinutes;

  if (endTotalMinutes >= 24 * 60) {
    throw new AppError("Session end time must finish before midnight on the scheduled date", 400);
  }

  const endHours = String(Math.floor(endTotalMinutes / 60)).padStart(2, "0");
  const endMins = String(endTotalMinutes % 60).padStart(2, "0");
  return `${endHours}:${endMins}`;
};

export const inferTimeSlot = (startTime: string, explicitSlot?: string): string => {
  const cleaned = explicitSlot?.trim();
  if (cleaned && cleaned.toLowerCase() !== "flexible") {
    return cleaned;
  }

  const hour = Number(startTime.split(":")[0]);
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 20) return "Evening";
  return "Night";
};

export interface CreateProposalInput {
  expectedListingType: SkillListingType;
  listingId: string;
  actorUserId: string;
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  durationMinutes: number;
  studentNote: string;
  sessionNotes: string;
}

export const createListingProposalSession = async (
  input: CreateProposalInput,
  skillListingRepository: ISkillListingRepository,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway
): Promise<SessionProposalDetails> => {
  const listing = await skillListingRepository.findById(input.listingId);
  const expectedLabel =
    input.expectedListingType === "teach" ? "teaching offer" : "learning request";

  if (!listing || listing.type !== input.expectedListingType) {
    throw new AppError(`No open ${expectedLabel} found`, 404);
  }

  if (listing.status !== "open") {
    throw new AppError(`This ${expectedLabel} is no longer open`, 400);
  }

  if (listing.userId === input.actorUserId) {
    const actionLabel =
      input.expectedListingType === "teach"
        ? "book your own teaching offer"
        : "offer to teach your own learning request";
    throw new AppError(`You cannot ${actionLabel}`, 400);
  }

  const [actorProfile, ownerProfile] = await Promise.all([
    userDirectoryGateway.getUserById(input.actorUserId),
    userDirectoryGateway.getUserById(listing.userId)
  ]);

  if (RESTRICTED_MODERATION_STATUSES.has(actorProfile.moderationStatus)) {
    throw new AppError("Your account is currently restricted from scheduling sessions", 403);
  }
  if (RESTRICTED_MODERATION_STATUSES.has(ownerProfile.moderationStatus)) {
    throw new AppError(`The creator of this ${expectedLabel} is currently unavailable`, 400);
  }

  const isBooking = input.expectedListingType === "teach";
  const studentId = isBooking ? input.actorUserId : listing.userId;
  const mentorId = isBooking ? listing.userId : input.actorUserId;
  const initiatedBy: SessionInitiator = isBooking ? "student" : "mentor";

  const duplicateExists = await sessionRepository.exists({
    listingId: listing.id,
    ...(isBooking ? { studentId: input.actorUserId } : { mentorId: input.actorUserId }),
    status: { in: ["pending", "scheduled", "live"] }
  });

  if (duplicateExists) {
    throw new AppError(
      isBooking
        ? "You already have an active or pending booking for this teaching offer"
        : "You have already sent an active teaching offer for this learning request",
      409
    );
  }

  const endTime = computeEndTime(input.startTime, input.durationMinutes);
  const timeSlot = inferTimeSlot(input.startTime, input.timeSlot);

  const callerConflicts = await sessionRepository.findConflictingSessions(
    [input.actorUserId],
    input.scheduledDate,
    input.startTime,
    endTime
  );
  if (callerConflicts.length > 0) {
    throw new AppError(
      "You already have another scheduled session overlapping this time slot",
      409
    );
  }

  const created = await sessionRepository.create({
    studentId,
    mentorId,
    listingId: listing.id,
    topic: listing.topic,
    category: listing.category,
    studentNote: input.studentNote.trim(),
    sessionNotes: input.sessionNotes.trim(),
    scheduledDate: input.scheduledDate,
    timeSlot,
    startTime: input.startTime,
    endTime,
    durationMinutes: input.durationMinutes,
    pricingType: listing.pricingType,
    feeAmountInr: listing.priceInr,
    escrowStatus: "none",
    status: "pending",
    initiatedBy,
    liveRoomId: randomUUID()
  });

  return toSessionProposalDetails(created);
};
