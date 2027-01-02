import { SessionInitiator } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import { IJoinLiveRoomUseCase } from "../../interfaces/use-cases/join-live-room.interface.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import { defaultCreatorInfo, toCreatorInfo } from "../../mappers/skill-listing.mapper.js";
import { LiveRoomSessionAccessInput, LiveRoomDetails } from "../../types/session-booking.types.js";
import { getLiveRoomJoinWindow } from "./live-room-window.helper.js";

export class JoinLiveRoomUseCase implements IJoinLiveRoomUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}
  async execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("session is not found", 404);
    }
    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have access to this live room", 403);
    }

    const joinWindow = getLiveRoomJoinWindow(existing);
    if (!joinWindow.canJoinNow) {
      throw new AppError(joinWindow.reason ?? "Live room is not open yet", 400);
    }

    let currentSession = existing;
    if (existing.status === "scheduled") {
      const updated = await this.sessionRepository.updateById(existing.id, {
        status: "live",
        actualStartedAt: existing.actualStartedAt ?? new Date()
      });
      if (!updated) {
        throw new AppError("Session not found", 404);
      }
      currentSession = updated;
    }

    const viewerRole: SessionInitiator =
      currentSession.studentId === input.userId ? "student" : "mentor";
    const peerId = viewerRole === "student" ? currentSession.mentorId : currentSession.studentId;
    const peerProfile = await this.userDirectoryGateway.getUserById(peerId).catch(() => null);

    return {
      session: toSessionProposalDetails(currentSession),
      liveRoomId: currentSession.liveRoomId,
      viewerRole,
      peer: peerProfile ? toCreatorInfo(peerProfile) : defaultCreatorInfo(peerId),
      joinWindow: getLiveRoomJoinWindow(currentSession)
    };
  }
}
