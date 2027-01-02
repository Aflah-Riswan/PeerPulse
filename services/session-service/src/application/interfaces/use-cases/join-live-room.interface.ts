import { LiveRoomDetails, LiveRoomSessionAccessInput } from "../../types/session-booking.types.js";

export interface IJoinLiveRoomUseCase {
  execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails>;
}
