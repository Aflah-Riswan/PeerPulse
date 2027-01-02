import type { SessionInitiator } from "../../domain/types/session-domain.types.js";

export interface LiveRoomMediaState {
  micEnabled: boolean;
  cameraEnabled: boolean;
  screenSharing: boolean;
}

export interface RoomParticipantInfo {
  userId: string;
  fullName: string;
  role: SessionInitiator;
}

export interface RoomJoinPayload {
  sessionId: string;
}

export interface RoomJoinAck {
  success: boolean;
  message?: string;
  roomId?: string;
  viewerRole?: SessionInitiator;
  peerPresent?: boolean;
}

export interface WebRtcSdpPayload {
  sessionId: string;
  sdp: {
    type: "offer" | "answer" | "pranswer" | "rollback";
    sdp?: string;
  };
}

export interface WebRtcIceCandidatePayload {
  sessionId: string;
  candidate: {
    candidate?: string;
    sdpMid?: string | null;
    sdpMLineIndex?: number | null;
    usernameFragment?: string | null;
  };
}

export interface RoomMediaStatePayload extends LiveRoomMediaState {
  sessionId: string;
}

export interface RoomChatSendPayload {
  sessionId: string;
  text: string;
}

export interface RoomChatSendAck {
  success: boolean;
  message?: string;
  chatMessage?: RoomChatMessage;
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

export interface ServerToClientEvents {
  "room:peer-joined": (peer: RoomParticipantInfo) => void;
  "room:peer-left": (payload: { userId: string; fullName: string }) => void;
  "room:peer-media-state": (payload: LiveRoomMediaState & { userId: string }) => void;
  "room:chat-message": (message: RoomChatMessage) => void;
  "room:session-ended": (payload: {
    endedByUserId: string;
    endedByName: string;
    status?: "completed" | "cancelled";
  }) => void;
  "webrtc:offer": (payload: { fromUserId: string; sdp: WebRtcSdpPayload["sdp"] }) => void;
  "webrtc:answer": (payload: { fromUserId: string; sdp: WebRtcSdpPayload["sdp"] }) => void;
  "webrtc:ice-candidate": (payload: {
    fromUserId: string;
    candidate: WebRtcIceCandidatePayload["candidate"];
  }) => void;
}

export interface ClientToServerEvents {
  "room:join": (payload: RoomJoinPayload, callback: (ack: RoomJoinAck) => void) => void;
  "room:leave": (payload: { sessionId: string }) => void;
  "room:media-state": (payload: RoomMediaStatePayload) => void;
  "room:chat-send": (
    payload: RoomChatSendPayload,
    callback: (ack: RoomChatSendAck) => void
  ) => void;
  "room:session-ended": (payload: {
    sessionId: string;
    status?: "completed" | "cancelled";
  }) => void;
  "webrtc:offer": (payload: WebRtcSdpPayload) => void;
  "webrtc:answer": (payload: WebRtcSdpPayload) => void;
  "webrtc:ice-candidate": (payload: WebRtcIceCandidatePayload) => void;
}

export interface LiveRoomSocketData {
  userId: string;
  joinedRooms: Record<string, RoomParticipantInfo>;
}
