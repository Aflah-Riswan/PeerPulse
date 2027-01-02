import { Mic, MicOff, MonitorUp } from "lucide-react";
import { useEffect, useRef } from "react";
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

export const RoomVideoTile = ({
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

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-lg">
      {stream && (cameraOn || screenSharing) ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center gap-2.5 px-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/20 text-lg font-extrabold text-indigo-300 ring-2 ring-indigo-500/30">
            {getInitials(displayName)}
          </div>
          <span className="text-xs font-medium text-slate-400">
            {waitingText ?? "Camera turned off"}
          </span>
        </div>
      )}

      <div className="absolute top-3 right-3 flex items-center gap-1.5">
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

      <div className="absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
        {displayName} · <span className="text-indigo-300 capitalize">{roleLabel}</span>
      </div>
    </div>
  );
};
