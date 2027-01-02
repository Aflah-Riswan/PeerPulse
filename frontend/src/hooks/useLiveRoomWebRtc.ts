import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { createLiveRoomSocket } from "../services/live-room.socket";
import type {
  LiveRoomMediaState,
  RoomChatMessage,
  RtcConnectionState,
} from "../types/live-room.types";

const RTC_CONFIG: RTCConfiguration = {
  iceCandidatePoolSize: 8,
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

const MEDIA_CONSTRAINTS: MediaStreamConstraints = {
  video: {
    width: { ideal: 1280, max: 1280 },
    height: { ideal: 720, max: 720 },
    frameRate: { ideal: 24, max: 30 },
  },
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },
};

const applyVideoBitrateCap = async (pc: RTCPeerConnection, maxBitrateBps: number): Promise<void> => {
  const videoSender = pc.getSenders().find((sender) => sender.track?.kind === "video");
  if (!videoSender) return;
  const params = videoSender.getParameters();
  if (!params.encodings || params.encodings.length === 0) {
    params.encodings = [{}];
  }
  params.encodings[0].maxBitrate = maxBitrateBps;
  await videoSender.setParameters(params).catch(() => {});
};

interface UseLiveRoomWebRtcOptions {
  sessionId: string;
  enabled: boolean;
  onRemoteSessionEnded?: () => void;
}

export const useLiveRoomWebRtc = ({
  sessionId,
  enabled,
  onRemoteSessionEnded,
}: UseLiveRoomWebRtcOptions) => {
  const [rtcState, setRtcState] = useState<RtcConnectionState>("connecting");
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerPresent, setPeerPresent] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [peerMediaState, setPeerMediaState] = useState<LiveRoomMediaState>({
    micEnabled: true,
    cameraEnabled: true,
    screenSharing: false,
  });
  const [chatMessages, setChatMessages] = useState<RoomChatMessage[]>([]);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteEndCallbackRef = useRef(onRemoteSessionEnded);

  useEffect(() => {
    remoteEndCallbackRef.current = onRemoteSessionEnded;
  }, [onRemoteSessionEnded]);

  const flushPendingIceCandidates = useCallback(async (pc: RTCPeerConnection) => {
    for (const candidate of pendingIceRef.current) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
    }
    pendingIceRef.current = [];
  }, []);

  const emitMediaState = useCallback(
    (next: LiveRoomMediaState) => {
      socketRef.current?.emit("room:media-state", { sessionId, ...next });
    },
    [sessionId],
  );

  const closePeerConnection = useCallback(() => {
    pendingIceRef.current = [];
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    setRemoteStream(null);
  }, []);

  const stopScreenShare = useCallback(async () => {
    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current = null;

    const camStream = cameraStreamRef.current;
    const camTrack = camStream?.getVideoTracks()[0] ?? null;
    const videoSender = pcRef.current?.getSenders().find((s) => s.track?.kind === "video");
    if (videoSender && camTrack) {
      await videoSender.replaceTrack(camTrack);
    }

    if (camStream) setLocalStream(camStream);
    setScreenSharing(false);
    emitMediaState({ micEnabled, cameraEnabled, screenSharing: false });
  }, [cameraEnabled, emitMediaState, micEnabled]);

  useEffect(() => {
    if (!enabled || !sessionId) return;

    let cancelled = false;

    const createPeerConnection = (socket: Socket, stream: MediaStream | null): RTCPeerConnection => {
      closePeerConnection();
      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      stream?.getTracks().forEach((track) => pc.addTrack(track, stream));
      void applyVideoBitrateCap(pc, 1_200_000);

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("webrtc:ice-candidate", {
            sessionId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const [firstStream] = event.streams;
        if (firstStream) {
          setRemoteStream(new MediaStream(firstStream.getTracks()));
          return;
        }
        setRemoteStream((prev) => {
          const tracks = prev ? [...prev.getTracks(), event.track] : [event.track];
          return new MediaStream(tracks);
        });
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") setRtcState("connected");
        else if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
          setRtcState("disconnected");
        }
      };

      return pc;
    };

    const startRoomConnection = async () => {
      let media: MediaStream | null = null;
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          media = await navigator.mediaDevices.getUserMedia(MEDIA_CONSTRAINTS);
          media.getVideoTracks().forEach((track) => {
            if ("contentHint" in track) track.contentHint = "motion";
          });
        } catch (err) {
          if (!cancelled) {
            setMediaError(
              err instanceof Error
                ? `Camera/microphone unavailable (${err.message}). Live chat still works.`
                : "Unable to access camera or microphone. Live chat still works.",
            );
          }
        }
      }

      if (cancelled) {
        media?.getTracks().forEach((track) => track.stop());
        return;
      }

      cameraStreamRef.current = media;
      setLocalStream(media);

      const socket = createLiveRoomSocket();
      socketRef.current = socket;

      socket.on("connect", () => {
        socket.emit(
          "room:join",
          { sessionId },
          (ack: { success: boolean; peerPresent?: boolean; message?: string }) => {
            if (!ack.success) {
              setMediaError(ack.message ?? "Could not join live signaling room.");
              setRtcState("disconnected");
              return;
            }
            setPeerPresent(Boolean(ack.peerPresent));
            setRtcState("waiting-peer");
          },
        );
      });

      socket.on("connect_error", (err: Error) => {
        setMediaError(err.message || "Unable to connect live room socket.");
        setRtcState("disconnected");
      });

      socket.on("room:peer-joined", async () => {
        setPeerPresent(true);
        const pc = createPeerConnection(socket, screenStreamRef.current ?? cameraStreamRef.current);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("webrtc:offer", { sessionId, sdp: offer });
      });

      socket.on("webrtc:offer", async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        setPeerPresent(true);
        const pc = createPeerConnection(socket, screenStreamRef.current ?? cameraStreamRef.current);
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        await flushPendingIceCandidates(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("webrtc:answer", { sessionId, sdp: answer });
      });

      socket.on("webrtc:answer", async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        const pc = pcRef.current;
        if (!pc) return;
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        await flushPendingIceCandidates(pc);
      });

      socket.on(
        "webrtc:ice-candidate",
        async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
          const pc = pcRef.current;
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
          } else {
            pendingIceRef.current.push(candidate);
          }
        },
      );

      socket.on("room:peer-media-state", (state: LiveRoomMediaState) => {
        setPeerMediaState({
          micEnabled: state.micEnabled,
          cameraEnabled: state.cameraEnabled,
          screenSharing: state.screenSharing,
        });
      });

      socket.on("room:chat-message", (message: RoomChatMessage) => {
        setChatMessages((prev) => [...prev, message]);
      });

      socket.on("room:peer-left", () => {
        setPeerPresent(false);
        setRtcState("waiting-peer");
        closePeerConnection();
      });

      socket.on("room:session-ended", () => {
        remoteEndCallbackRef.current?.();
      });
    };

    void startRoomConnection();

    return () => {
      cancelled = true;
      closePeerConnection();
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
      screenStreamRef.current = null;
      socketRef.current?.emit("room:leave", { sessionId });
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [closePeerConnection, enabled, flushPendingIceCandidates, sessionId]);

  const toggleMic = () => {
    const next = !micEnabled;
    cameraStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = next;
    });
    setMicEnabled(next);
    emitMediaState({ micEnabled: next, cameraEnabled, screenSharing });
  };

  const toggleCamera = () => {
    const next = !cameraEnabled;
    cameraStreamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = next;
    });
    setCameraEnabled(next);
    emitMediaState({ micEnabled, cameraEnabled: next, screenSharing });
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      await stopScreenShare();
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      setMediaError("Screen sharing is not supported in this browser.");
      return;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = screenStream.getVideoTracks()[0];
      if (!screenTrack) {
        screenStream.getTracks().forEach((track) => track.stop());
        return;
      }

      screenStreamRef.current = screenStream;
      if ("contentHint" in screenTrack) screenTrack.contentHint = "detail";
      screenTrack.onended = () => {
        void stopScreenShare();
      };

      const videoSender = pcRef.current?.getSenders().find((s) => s.track?.kind === "video");
      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
      }

      setLocalStream(screenStream);
      setScreenSharing(true);
      emitMediaState({ micEnabled, cameraEnabled, screenSharing: true });
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError" && err.name !== "NotAllowedError") {
        setMediaError(`Failed to share screen: ${err.message}`);
      }
    }
  };

  const sendChatMessage = (text: string): Promise<{ success: boolean; message?: string }> =>
    new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, message: "Socket not connected" });
        return;
      }
      socketRef.current.emit("room:chat-send", { sessionId, text }, resolve);
    });

  const notifySessionEnded = () => {
    socketRef.current?.emit("room:session-ended", { sessionId });
  };

  const effectiveRtcState: RtcConnectionState = enabled ? rtcState : "idle";

  return {
    rtcState: effectiveRtcState,
    mediaError,
    dismissMediaError: () => setMediaError(null),
    localStream,
    remoteStream,
    peerPresent,
    micEnabled,
    cameraEnabled,
    screenSharing,
    peerMediaState,
    chatMessages,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
    sendChatMessage,
    notifySessionEnded,
  };
};
