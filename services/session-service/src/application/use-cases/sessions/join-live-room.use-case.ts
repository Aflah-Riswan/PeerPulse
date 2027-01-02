import { AppError } from "../../../errors/app.error.js";
import { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import { IJoinLiveRoomUseCase } from "../../interfaces/use-cases/join-live-room.interface.js";

import { LiveRoomSessionAccessInput, LiveRoomDetails } from "../../types/session-booking.types.js";
import {
  buildLiveRoomDetails,
  findAuthorizedRoomSession,
  getLiveRoomJoinWindow
} from "./live-room-window.helper.js";

export class JoinLiveRoomUseCase implements IJoinLiveRoomUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly reviewRepository?: IReviewRepository
  ) {}
  async execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails> {
    const existing = await findAuthorizedRoomSession(
      this.sessionRepository,
      input.sessionId,
      input.userId
    );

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

    return buildLiveRoomDetails(
      currentSession,
      input.userId,
      this.userDirectoryGateway,
      getLiveRoomJoinWindow(currentSession),
      this.reviewRepository
    );
  }
}
