import { Mic, MicOff, MonitorUp } from "lucide-react";
import { memo, useEffect, useRef } from "react";
import { getInitials } from "../../utils/format.utils";

interface RoomVideoTileProps {
  stream: MediaStream | null;
  displayName: string;
  roleLabel: string;
  muted: boolean;
  cameraOn: boolean;
  micOn: boolean;
  screenSharing?: boolean;
  waitingText?: string;
}

export const RoomVideoTile = memo(
  ({
    stream,
    displayName,
    roleLabel,
    muted,
    cameraOn,
    micOn,
    screenSharing = false,
    waitingText,
  }: RoomVideoTileProps) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const hasVideoTrack = Boolean(stream && stream.getVideoTracks().length > 0);
    const showVideo = hasVideoTrack && (cameraOn || screenSharing);

    useEffect(() => {
      const videoEl = videoRef.current;
      if (!videoEl) return;

      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }

      if (stream) {
        void videoEl.play().catch(() => {});
      }
    }, [stream, cameraOn, screenSharing]);

    return (
      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-lg">
        {/* Keep video element mounted so toggling camera off -> on is instant and remote audio never drops */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className={`h-full w-full object-cover transition-opacity duration-150 ${
            showVideo ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        {!showVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-900 px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/20 text-lg font-extrabold text-indigo-300 ring-2 ring-indigo-500/30">
              {getInitials(displayName)}
            </div>
            <span className="text-xs font-medium text-slate-400">
              {waitingText ?? "Camera turned off"}
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          {screenSharing && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
              <MonitorUp size={12} />
              <span>Sharing Screen</span>
            </span>
          )}
          <span
            title={micOn ? "Microphone on" : "Microphone muted"}
            className={`flex h-7 w-7 items-center justify-center rounded-full ${
              micOn ? "bg-slate-800/85 text-emerald-400" : "bg-rose-500/90 text-white"
            }`}
          >
            {micOn ? <Mic size={13} /> : <MicOff size={13} />}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 z-10 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
          {displayName} · <span className="text-indigo-300 capitalize">{roleLabel}</span>
        </div>
      </div>
    );
  },
);
RoomVideoTile.displayName = "RoomVideoTile";
