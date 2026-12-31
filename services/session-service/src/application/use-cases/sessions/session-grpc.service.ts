import crypto from "crypto";
import { AppError } from "../../../errors/app.error.js";
import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISessionGrpcService } from "../../interfaces/use-cases/session-grpc.service.interface.js";
import type {
  CreateInstantSessionGrpcInput,
  GetSessionByIdGrpcInput,
  SessionGrpcSummaryDto
} from "../../types/session-grpc.types.js";

const formatDate = (date: Date): string => date.toISOString().slice(0, 10);
const formatTime = (date: Date): string => date.toISOString().slice(11, 16);

const getTimeSlotLabel = (hour: number): string => {
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 21) return "Evening";
  return "Night";
};

const toSessionGrpcSummaryDto = (session: SessionEntity): SessionGrpcSummaryDto => ({
  id: session.id,
  liveRoomId: session.liveRoomId,
  studentId: session.studentId,
  mentorId: session.mentorId,
  topic: session.topic,
  category: session.category,
  status: session.status,
  scheduledDate: session.scheduledDate,
  startTime: session.startTime,
  endTime: session.endTime,
  durationMinutes: session.durationMinutes
});

export class SessionGrpcService implements ISessionGrpcService {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async createInstantSession(input: CreateInstantSessionGrpcInput): Promise<SessionGrpcSummaryDto> {
    if (!input.studentId || !input.mentorId) {
      throw new AppError("Both studentId and mentorId are required", 400);
    }
    if (input.studentId === input.mentorId) {
      throw new AppError("Cannot start an instant session with yourself", 400);
    }

    await Promise.all([
      this.userDirectoryGateway.getUserById(input.studentId),
      this.userDirectoryGateway.getUserById(input.mentorId)
    ]);

    const now = new Date();
    const durationMinutes = input.durationMinutes > 0 ? input.durationMinutes : 60;
    const endDate = new Date(now.getTime() + durationMinutes * 60 * 1000);
    const liveRoomId = `ROOM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const created = await this.sessionRepository.create({
      studentId: input.studentId,
      mentorId: input.mentorId,
      listingId: null,
      topic: input.topic.trim() || "Instant Peer Session",
      category: input.category.trim() || "General",
      studentNote: "Instant session initiated from buddy chat",
      scheduledDate: formatDate(now),
      timeSlot: getTimeSlotLabel(now.getUTCHours()),
      startTime: formatTime(now),
      endTime: formatTime(endDate),
      durationMinutes,
      pricingType: "free",
      feeAmountInr: 0,
      escrowStatus: "none",
      status: "live",
      liveRoomId,
      actualStartedAt: now
    });

    return toSessionGrpcSummaryDto(created);
  }

  async getSessionById(input: GetSessionByIdGrpcInput): Promise<SessionGrpcSummaryDto> {
    if (!input.sessionId) {
      throw new AppError("Session ID is required", 400);
    }
    const session = await this.sessionRepository.findById(input.sessionId);
    if (!session) {
      throw new AppError("Session not found", 404);
    }
    return toSessionGrpcSummaryDto(session);
  }
}
