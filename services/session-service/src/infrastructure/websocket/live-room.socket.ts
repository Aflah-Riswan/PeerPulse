import { randomUUID } from "node:crypto";
import type { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { Server, type Socket } from "socket.io";
import type { IUserDirectoryGateway } from "../../application/interfaces/gateways/user-directory.gateway.interface.js";
import type { IJoinLiveRoomUseCase } from "../../application/interfaces/use-cases/join-live-room.interface.js";
import type {
  ClientToServerEvents,
  LiveRoomSocketData,
  RoomChatMessage,
  RoomParticipantInfo,
  ServerToClientEvents
} from "../../application/types/live-room-socket.types.js";
import { env } from "../config/env.js";

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  LiveRoomSocketData
>;

const roomKeyFor = (sessionId: string): string => `live-room:${sessionId}`;

const resolveSocketUserId = (socket: TypedSocket): string | null => {
  const gatewayUserId = socket.handshake.headers["x-user-id"];
  if (typeof gatewayUserId === "string" && gatewayUserId.trim()) {
    return gatewayUserId.trim();
  }

  const rawAuthToken =
    typeof socket.handshake.auth?.token === "string"
      ? socket.handshake.auth.token
      : typeof socket.handshake.headers.authorization === "string" &&
          socket.handshake.headers.authorization.startsWith("Bearer ")
        ? socket.handshake.headers.authorization.slice(7)
        : null;

  if (rawAuthToken && env.JWT_ACCESS_SECRET) {
    try {
      const payload = jwt.verify(rawAuthToken, env.JWT_ACCESS_SECRET) as { userId?: string };
      if (payload.userId) return payload.userId;
    } catch {
      return null;
    }
  }

  return null;
};

export const attachLiveRoomSocketServer = (
  httpServer: HttpServer,
  joinLiveRoomUseCase: IJoinLiveRoomUseCase,
  userDirectoryGateway: IUserDirectoryGateway
): Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  LiveRoomSocketData
> => {
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    Record<string, never>,
    LiveRoomSocketData
  >(httpServer, {
    path: "/api/v1/sessions/socket.io"
  });

  io.use((socket, next) => {
    if (env.GATEWAY_INTERNAL_SECRET) {
      const secret = socket.handshake.headers["x-gateway-secret"];
      if (secret !== env.GATEWAY_INTERNAL_SECRET) {
        next(new Error("Unauthorized direct socket access"));
        return;
      }
    }

    const userId = resolveSocketUserId(socket);
    if (!userId) {
      next(new Error("Authentication required"));
      return;
    }

    socket.data.userId = userId;
    socket.data.joinedRooms = {};
    next();
  });

  io.on("connection", (socket) => {
    const getParticipant = (sessionId: string) => socket.data.joinedRooms[sessionId] ?? null;

    const emitPeerLeftIfNoOtherSockets = async (
      sessionId: string,
      participant: RoomParticipantInfo
    ): Promise<void> => {
      const key = roomKeyFor(sessionId);
      const remaining = await io.in(key).fetchSockets();
      const hasOtherTab = remaining.some(
        (remote) => remote.id !== socket.id && remote.data.userId === participant.userId
      );
      if (!hasOtherTab) {
        socket.to(key).emit("room:peer-left", {
          userId: participant.userId,
          fullName: participant.fullName
        });
      }
    };

    socket.on("room:join", async (payload, callback) => {
      if (typeof callback !== "function") return;
      if (!payload || typeof payload.sessionId !== "string" || !payload.sessionId.trim()) {
        callback({ success: false, message: "Invalid session ID" });
        return;
      }

      try {
        const roomDetails = await joinLiveRoomUseCase.execute({
          sessionId: payload.sessionId,
          userId: socket.data.userId
        });
        const profile = await userDirectoryGateway
          .getUserById(socket.data.userId)
          .catch(() => null);

        const key = roomKeyFor(roomDetails.session.id);
        await socket.join(key);

        const participant = {
          userId: socket.data.userId,
          fullName:
            profile?.fullName || (roomDetails.viewerRole === "mentor" ? "Mentor" : "Student"),
          role: roomDetails.viewerRole
        };
        socket.data.joinedRooms[roomDetails.session.id] = participant;

        const roomSockets = await io.in(key).fetchSockets();
        const peerPresent = roomSockets.some((remote) => remote.data.userId !== participant.userId);

        socket.to(key).emit("room:peer-joined", participant);
        callback({
          success: true,
          roomId: roomDetails.session.id,
          viewerRole: roomDetails.viewerRole,
          peerPresent
        });
      } catch (error) {
        callback({
          success: false,
          message: error instanceof Error ? error.message : "Failed to join live room"
        });
      }
    });

    socket.on("room:leave", (payload) => {
      if (!payload || typeof payload.sessionId !== "string") return;
      const participant = getParticipant(payload.sessionId);
      if (!participant) return;
      const key = roomKeyFor(payload.sessionId);
      void socket.leave(key);
      delete socket.data.joinedRooms[payload.sessionId];
      void emitPeerLeftIfNoOtherSockets(payload.sessionId, participant);
    });

    socket.on("webrtc:offer", (payload) => {
      if (!payload || typeof payload.sessionId !== "string" || !getParticipant(payload.sessionId)) {
        return;
      }
      socket.to(roomKeyFor(payload.sessionId)).emit("webrtc:offer", {
        fromUserId: socket.data.userId,
        sdp: payload.sdp
      });
    });

    socket.on("webrtc:answer", (payload) => {
      if (!payload || typeof payload.sessionId !== "string" || !getParticipant(payload.sessionId)) {
        return;
      }
      socket.to(roomKeyFor(payload.sessionId)).emit("webrtc:answer", {
        fromUserId: socket.data.userId,
        sdp: payload.sdp
      });
    });

    socket.on("webrtc:ice-candidate", (payload) => {
      if (!payload || typeof payload.sessionId !== "string" || !getParticipant(payload.sessionId)) {
        return;
      }
      socket.to(roomKeyFor(payload.sessionId)).emit("webrtc:ice-candidate", {
        fromUserId: socket.data.userId,
        candidate: payload.candidate
      });
    });

    socket.on("room:media-state", (payload) => {
      if (!payload || typeof payload.sessionId !== "string" || !getParticipant(payload.sessionId)) {
        return;
      }
      socket.to(roomKeyFor(payload.sessionId)).emit("room:peer-media-state", {
        userId: socket.data.userId,
        micEnabled: payload.micEnabled,
        cameraEnabled: payload.cameraEnabled,
        screenSharing: payload.screenSharing
      });
    });

    socket.on("room:chat-send", (payload, callback) => {
      if (typeof callback !== "function") return;
      if (!payload || typeof payload.sessionId !== "string" || typeof payload.text !== "string") {
        callback({ success: false, message: "Invalid chat payload" });
        return;
      }
      const participant = getParticipant(payload.sessionId);
      const trimmed = payload.text.trim();
      if (!participant) {
        callback({ success: false, message: "Join the live room first" });
        return;
      }
      if (!trimmed || trimmed.length > 1000) {
        callback({ success: false, message: "Message must be between 1 and 1000 characters" });
        return;
      }

      const chatMessage: RoomChatMessage = {
        id: randomUUID(),
        sessionId: payload.sessionId,
        senderId: participant.userId,
        senderName: participant.fullName,
        senderRole: participant.role,
        text: trimmed,
        sentAt: new Date().toISOString()
      };

      io.in(roomKeyFor(payload.sessionId)).emit("room:chat-message", chatMessage);
      callback({ success: true, chatMessage });
    });

    socket.on("room:session-ended", (payload) => {
      if (!payload || typeof payload.sessionId !== "string") return;
      const participant = getParticipant(payload.sessionId);
      if (!participant) return;
      socket.to(roomKeyFor(payload.sessionId)).emit("room:session-ended", {
        endedByUserId: participant.userId,
        endedByName: participant.fullName,
        ...(payload.status ? { status: payload.status } : {})
      });
    });

    socket.on("disconnecting", () => {
      for (const [sessionId, participant] of Object.entries(socket.data.joinedRooms)) {
        void emitPeerLeftIfNoOtherSockets(sessionId, participant);
      }
    });
  });

  return io;
};
