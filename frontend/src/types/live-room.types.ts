import type { SessionInitiator } from "./my-learnings.types";

export interface LiveRoomMediaState {
  micEnabled: boolean;
  cameraEnabled: boolean;
  screenSharing: boolean;
}

export interface RoomChatMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  senderRole: SessionInitiator;
  text: string;
  sentAt: string;
}

export type RtcConnectionState =
  | "idle"
  | "connecting"
  | "waiting-peer"
  | "connected"
  | "disconnected";
