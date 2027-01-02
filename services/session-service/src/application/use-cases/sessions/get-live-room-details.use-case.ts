import { AppError } from "../../../errors/app.error.js";
import { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import { IGetLiveRoomDetailsUseCase } from "../../interfaces/use-cases/get-liveroom-details.interface.js";
import { LiveRoomSessionAccessInput, LiveRoomDetails } from "../../types/session-booking.types.js";
import { getLiveRoomJoinWindow } from "./live-room-window.helper.js";
import { toSessionProposalDetails } from "../../mappers/session-booking.mapper.js";
import { defaultCreatorInfo, toCreatorInfo } from "../../mappers/skill-listing.mapper.js";
import { SessionInitiator } from "../../../domain/types/session-domain.types.js";

export class GetLiveRoomDetailsUseCase implements IGetLiveRoomDetailsUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}
  async execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session is not found", 404);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have access to this live room", 403);
    }
    const viewerRole: SessionInitiator = existing.studentId === input.userId ? "student" : "mentor";
    const peerId = viewerRole === "student" ? existing.mentorId : existing.studentId;
    const peerProfile = await this.userDirectoryGateway.getUserById(peerId).catch(() => null);
    return {
      session: toSessionProposalDetails(existing),
      liveRoomId: existing.liveRoomId,
      viewerRole,
      peer: peerProfile ? toCreatorInfo(peerProfile) : defaultCreatorInfo(peerId),
      joinWindow: getLiveRoomJoinWindow(existing)
    };
  }
}
