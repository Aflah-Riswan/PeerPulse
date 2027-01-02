import { LiveRoomDetails, LiveRoomSessionAccessInput } from "../../types/session-booking.types.js";

export interface IGetLiveRoomDetailsUseCase {
  execute(input: LiveRoomSessionAccessInput): Promise<LiveRoomDetails>;
}
