import { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import { IGetLiveRoomDetailsUseCase } from "../../interfaces/use-cases/get-liveroom-details.interface.js";
import { LiveRoomDetails, LiveRoomSessionAccessInput } from "../../types/session-booking.types.js";
import { buildLiveRoomDetails, findAuthorizedRoomSession } from "./live-room-window.helper.js";

export class GetLiveRoomDetailsUseCase implements IGetLiveRoomDetailsUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}
  async execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails> {
    const existing = await findAuthorizedRoomSession(
      this.sessionRepository,
      input.sessionId,
      input.userId
    );
    return buildLiveRoomDetails(existing, input.userId, this.userDirectoryGateway);
  }
}
