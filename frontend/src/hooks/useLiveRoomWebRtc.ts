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
    { urls: "stun:stun2.l.google.com:19302" },
  ],
};

const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
};

const PREFERRED_MEDIA_CONSTRAINTS: MediaStreamConstraints = {
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 24 },
  },
  audio: AUDIO_CONSTRAINTS,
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

const findVideoSender = (pc: RTCPeerConnection | null): RTCRtpSender | null =>
  pc
    ?.getTransceivers()
    .find(
      (transceiver) =>
        transceiver.sender.track?.kind === "video" ||
        transceiver.receiver.track?.kind === "video",
    )?.sender ?? null;

interface AcquiredMediaResult {
  stream: MediaStream | null;
  warning: string | null;
}

const acquireLocalMediaWithFallback = async (): Promise<AcquiredMediaResult> => {
  if (!navigator.mediaDevices?.getUserMedia) {
    return {
      stream: null,
      warning: window.isSecureContext
        ? "Camera and microphone are not supported in this browser."
        : "Camera/microphone access requires HTTPS or localhost.",
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia(PREFERRED_MEDIA_CONSTRAINTS);
    stream.getVideoTracks().forEach((track) => {
      if ("contentHint" in track) track.contentHint = "motion";
    });
    return { stream, warning: null };
  } catch (preferredErr) {
    try {
      const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      fallbackStream.getVideoTracks().forEach((track) => {
        if ("contentHint" in track) track.contentHint = "motion";
      });
      return { stream: fallbackStream, warning: null };
    } catch {
      try {
        const audioOnlyStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: AUDIO_CONSTRAINTS,
        });
        const reason =
          preferredErr instanceof Error ? preferredErr.message : "Camera unavailable or busy";
        return {
          stream: audioOnlyStream,
          warning: `Camera unavailable (${reason}) — joined with microphone audio only.`,
        };
      } catch (audioErr) {
        const reason =
          audioErr instanceof Error ? audioErr.message : "Permission denied or device busy";
        return {
          stream: null,
          warning: `Camera/microphone unavailable (${reason}). Live chat & viewing peer video still work.`,
        };
      }
    }
  }
};

interface UseLiveRoomWebRtcOptions {
  sessionId: string;
  enabled: boolean;
  onRemoteSessionEnded?: (payload?: { status?: "completed" | "cancelled" }) => void;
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
  const [reconnectNonce, setReconnectNonce] = useState(0);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteEndCallbackRef = useRef(onRemoteSessionEnded);
  const mediaStateRef = useRef<LiveRoomMediaState>({
    micEnabled: true,
    cameraEnabled: true,
    screenSharing: false,
  });

  useEffect(() => {
    remoteEndCallbackRef.current = onRemoteSessionEnded;
  }, [onRemoteSessionEnded]);

  useEffect(() => {
    mediaStateRef.current = { micEnabled, cameraEnabled, screenSharing };
  }, [cameraEnabled, micEnabled, screenSharing]);

  const flushPendingIceCandidates = useCallback(async (pc: RTCPeerConnection) => {
    for (const candidate of pendingIceRef.current) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
    }
    pendingIceRef.current = [];
  }, []);

  const emitMediaState = useCallback(
    (next: LiveRoomMediaState) => {
      mediaStateRef.current = next;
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
    const videoSender = findVideoSender(pcRef.current);
    if (videoSender) {
      await videoSender.replaceTrack(camTrack).catch(() => {});
    }

    if (camStream) setLocalStream(new MediaStream(camStream.getTracks()));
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

      const audioTracks = stream?.getAudioTracks() ?? [];
      const videoTracks = stream?.getVideoTracks() ?? [];

      audioTracks.forEach((track) => stream && pc.addTrack(track, stream));
      videoTracks.forEach((track) => stream && pc.addTrack(track, stream));

      // Ensure both audio and video m-lines negotiate even when a participant joins without camera/mic
      if (audioTracks.length === 0) {
        pc.addTransceiver("audio", { direction: "sendrecv" });
      }
      if (videoTracks.length === 0) {
        pc.addTransceiver("video", { direction: "sendrecv" });
      }

      if (videoTracks.length > 0) {
        void applyVideoBitrateCap(pc, 1_200_000);
      }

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
          const existing = prev ? prev.getTracks() : [];
          if (existing.some((track) => track.id === event.track.id)) {
            return new MediaStream(existing);
          }
          return new MediaStream([...existing, event.track]);
        });
      };

      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
          setRtcState("connected");
        } else if (pc.iceConnectionState === "failed") {
          setRtcState("disconnected");
          pc.restartIce();
        }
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
      const { stream: media, warning } = await acquireLocalMediaWithFallback();

      if (cancelled) {
        media?.getTracks().forEach((track) => track.stop());
        return;
      }

      if (warning) {
        setMediaError(warning);
      }

      const hasAudio = Boolean(media && media.getAudioTracks().length > 0);
      const hasVideo = Boolean(media && media.getVideoTracks().length > 0);

      cameraStreamRef.current = media;
      setLocalStream(media);
      setMicEnabled(hasAudio);
      setCameraEnabled(hasVideo);
      mediaStateRef.current = {
        micEnabled: hasAudio,
        cameraEnabled: hasVideo,
        screenSharing: false,
      };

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
            socket.emit("room:media-state", { sessionId, ...mediaStateRef.current });
          },
        );
      });

      socket.on("connect_error", (err: Error) => {
        setMediaError(err.message || "Unable to connect live room socket.");
        setRtcState("disconnected");
      });

      socket.on("room:peer-joined", async () => {
        setPeerPresent(true);
        socket.emit("room:media-state", { sessionId, ...mediaStateRef.current });
        try {
          const pc = createPeerConnection(socket, screenStreamRef.current ?? cameraStreamRef.current);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("webrtc:offer", { sessionId, sdp: offer });
        } catch (err) {
          setMediaError(
            err instanceof Error ? `WebRTC offer failed: ${err.message}` : "Failed to start video call.",
          );
        }
      });

      socket.on("webrtc:offer", async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        setPeerPresent(true);
        try {
          const pc = createPeerConnection(socket, screenStreamRef.current ?? cameraStreamRef.current);
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          await flushPendingIceCandidates(pc);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit("webrtc:answer", { sessionId, sdp: answer });
        } catch (err) {
          setMediaError(
            err instanceof Error ? `WebRTC answer failed: ${err.message}` : "Failed to connect video call.",
          );
        }
      });

      socket.on("webrtc:answer", async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        const pc = pcRef.current;
        if (!pc) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          await flushPendingIceCandidates(pc);
        } catch (err) {
          setMediaError(
            err instanceof Error ? `WebRTC sync failed: ${err.message}` : "Failed to sync video call.",
          );
        }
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

      socket.on(
        "room:session-ended",
        (payload?: { status?: "completed" | "cancelled" }) => {
          remoteEndCallbackRef.current?.(payload);
        },
      );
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
  }, [closePeerConnection, enabled, flushPendingIceCandidates, reconnectNonce, sessionId]);

  const toggleMic = () => {
    const audioTracks = cameraStreamRef.current?.getAudioTracks() ?? [];
    if (audioTracks.length === 0) {
      setMediaError("No microphone detected or permission denied.");
      return;
    }
    const next = !micEnabled;
    audioTracks.forEach((track) => {
      track.enabled = next;
    });
    setMicEnabled(next);
    emitMediaState({ micEnabled: next, cameraEnabled, screenSharing });
  };

  const toggleCamera = async () => {
    const existingVideoTracks = cameraStreamRef.current?.getVideoTracks() ?? [];
    if (existingVideoTracks.length === 0) {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({
          video: PREFERRED_MEDIA_CONSTRAINTS.video,
          audio: false,
        });
        const newVideoTrack = videoStream.getVideoTracks()[0];
        if (!newVideoTrack) return;
        if ("contentHint" in newVideoTrack) newVideoTrack.contentHint = "motion";

        if (!cameraStreamRef.current) {
          cameraStreamRef.current = videoStream;
        } else {
          cameraStreamRef.current.addTrack(newVideoTrack);
        }

        const videoSender = findVideoSender(pcRef.current);
        if (videoSender) {
          await videoSender.replaceTrack(newVideoTrack);
        }

        setLocalStream(new MediaStream(cameraStreamRef.current.getTracks()));
        setCameraEnabled(true);
        setMediaError(null);
        emitMediaState({ micEnabled, cameraEnabled: true, screenSharing });
      } catch (err) {
        setMediaError(
          err instanceof Error
            ? `Cannot open camera: ${err.message}`
            : "Camera is still busy or permission denied.",
        );
      }
      return;
    }

    const next = !cameraEnabled;
    existingVideoTracks.forEach((track) => {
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

      const videoSender = findVideoSender(pcRef.current);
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

  const notifySessionEnded = (status: "completed" | "cancelled" = "completed") => {
    socketRef.current?.emit("room:session-ended", { sessionId, status });
  };

  const reconnectSession = () => {
    setRtcState("connecting");
    setMediaError(null);
    setReconnectNonce((prev) => prev + 1);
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
    reconnectSession,
  };
};
