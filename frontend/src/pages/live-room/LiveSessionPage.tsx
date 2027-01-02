import axios from "axios";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Radio,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Video,
  VideoOff,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AssignAiInterviewModal } from "../../components/sessions/AssignAiInterviewModal";
import { CompleteSessionModal } from "../../components/sessions/CompleteSessionModal";
import { RejectSessionModal } from "../../components/sessions/RejectSessionModal";
import { ReportAbuseModal } from "../../components/sessions/ReportAbuseModal";
import { RoomVideoTile } from "../../components/sessions/RoomVideoTile";
import { SubmitReviewModal } from "../../components/sessions/SubmitReviewModal";
import { ROUTES } from "../../constants/routes.constants";
import { useLiveRoomWebRtc } from "../../hooks/useLiveRoomWebRtc";
import { useSessionEndClock } from "../../hooks/useSessionEndClock";
import { sessionBookingService } from "../../services/session-booking.service";
import { useAppSelector } from "../../store/hooks";
import type { LiveRoomDetails } from "../../types/my-learnings.types";
import { getErrorMessage } from "../../utils/error.utils";
import { formatDate, getInitials } from "../../utils/format.utils";
import {
  canCompleteLiveSession,
  formatCallClock,
  toLiveModalSession,
} from "../../utils/live-room.utils";
import { formatTime12h } from "../../utils/schedule.utils";

type SidebarTab = "chat" | "info";

const CallTimerBadge = ({ active }: { active: boolean }) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200">
      <Clock size={13} className="text-rose-400" />
      <span className="font-mono">{formatCallClock(seconds)}</span>
    </div>
  );
};

export const LiveSessionPage = () => {
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.user);

  const [roomDetails, setRoomDetails] = useState<LiveRoomDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("chat");
  const [chatDraft, setChatDraft] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [hasSubmittedReview, setHasSubmittedReview] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const effectiveError = !sessionId ? "Missing session ID." : error;
  const effectiveLoading = Boolean(sessionId) && isLoading;

  useEffect(() => {
    if (!sessionId) return;

    const controller = new AbortController();
    const prepareLiveSession = async () => {
      try {
        const details = await sessionBookingService.getLiveRoomDetails(
          sessionId,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        if (!details.joinWindow.canJoinNow || details.session.status === "completed") {
          navigate(`/live-room/${sessionId}`, { replace: true });
          return;
        }

        const liveDetails =
          details.session.status === "scheduled"
            ? await sessionBookingService.joinLiveRoom(sessionId)
            : details;
        if (controller.signal.aborted) return;

        setRoomDetails(liveDetails);
        setError(null);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err, "Unable to enter the live session."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void prepareLiveSession();
    return () => controller.abort();
  }, [navigate, sessionId]);

  const handleRemoteSessionEnded = useCallback(
    (payload?: { status?: "completed" | "cancelled" }) => {
      const nextStatus = payload?.status === "cancelled" ? "cancelled" : "completed";
      setRoomDetails((prev) =>
        prev ? { ...prev, session: { ...prev.session, status: nextStatus } } : prev,
      );
      setNotice(
        nextStatus === "cancelled"
          ? "This session was cancelled by the other participant."
          : "The session has been marked as completed.",
      );
    },
    [],
  );

  const isLiveActive = Boolean(
    roomDetails && roomDetails.session.status === "live" && roomDetails.joinWindow.canJoinNow,
  );

  const {
    rtcState,
    mediaError,
    dismissMediaError,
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
  } = useLiveRoomWebRtc({
    sessionId,
    enabled: isLiveActive,
    onRemoteSessionEnded: handleRemoteSessionEnded,
  });

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  const nowMs = useSessionEndClock(
    roomDetails
      ? [
          {
            scheduledDate: roomDetails.session.scheduledDate,
            endTime: roomDetails.session.endTime,
            endsAt: roomDetails.session.endsAt ?? roomDetails.joinWindow.endsAt,
            status: roomDetails.session.status,
          },
        ]
      : [],
  );
  const canCompleteSessionNow = canCompleteLiveSession(roomDetails, nowMs);
  const alreadyReviewed =
    hasSubmittedReview ||
    Boolean(
      roomDetails &&
      (roomDetails.viewerRole === "mentor"
        ? roomDetails.hasMentorReviewed
        : roomDetails.hasStudentReviewed),
    );
  const modalSession = toLiveModalSession(roomDetails, alreadyReviewed);

  const backRoute =
    roomDetails?.viewerRole === "mentor" ? ROUTES.MY_TEACHINGS : ROUTES.MY_LEARNINGS;
  const peerRoleLabel = roomDetails?.viewerRole === "mentor" ? "Student" : "Mentor";
  const selfName = currentUser?.fullName ?? (roomDetails?.viewerRole === "mentor" ? "You" : "You");

  const handleSendChat = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    setChatError(null);
    const result = await sendChatMessage(trimmed);
    if (!result.success) {
      setChatError(result.message ?? "Failed to send message.");
      return;
    }
    setChatDraft("");
  };

  if (effectiveLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm font-medium text-slate-300">
        <Loader2 size={22} className="mr-2.5 animate-spin text-indigo-400" />
        <span>Connecting you to the live session room...</span>
      </div>
    );
  }

  if (effectiveError || !roomDetails) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-white">
        <div className="flex max-w-md items-center gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm font-medium text-rose-200">
          <AlertCircle size={20} className="shrink-0 text-rose-400" />
          <span>{effectiveError ?? "Live session is unavailable."}</span>
        </div>
        <Link
          to={sessionId ? `/live-room/${sessionId}` : ROUTES.MY_LEARNINGS}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          Back to Live Room Lobby
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3 backdrop-blur-xs lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(backRoute)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <ArrowLeft size={14} />
            <span>Leave</span>
          </button>

          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-bold text-indigo-300 capitalize">
            {roomDetails.viewerRole} View
          </span>
        </div>

        <div className="flex items-center gap-2 text-center">
          <Radio size={14} className="animate-pulse text-rose-400" />
          <h1 className="max-w-md truncate text-sm font-extrabold text-white">
            {roomDetails.session.topic}
          </h1>
          <span className="hidden rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 sm:inline">
            {roomDetails.session.category}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <CallTimerBadge active={isLiveActive} />

          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            title="Report abuse or misconduct"
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
          >
            <ShieldAlert size={13} />
            <span className="hidden sm:inline">Report</span>
          </button>

          <button
            type="button"
            onClick={reconnectSession}
            title="Reconnect media & signaling"
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <RefreshCw size={12} />
            <span className="hidden sm:inline">Reconnect</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              rtcState === "connected"
                ? "bg-emerald-500/20 text-emerald-300"
                : rtcState === "disconnected"
                  ? "bg-rose-500/20 text-rose-300"
                  : "bg-amber-500/20 text-amber-300"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            <span>
              {rtcState === "connected"
                ? "Peer Connected"
                : rtcState === "disconnected"
                  ? "Reconnecting..."
                  : peerPresent
                    ? "Connecting Media..."
                    : `Waiting for ${roomDetails.peer.fullName}`}
            </span>
          </span>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[1fr_360px]">
        {/* Left: Video Stage & Controls */}
        <main className="flex flex-col justify-between gap-4 p-4 lg:p-6">
          <div className="flex flex-col gap-3">
            {notice && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>{notice}</span>
                </div>
                {roomDetails.session.status === "completed" &&
                  roomDetails.viewerRole === "student" &&
                  !hasSubmittedReview && (
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-white hover:bg-amber-600"
                    >
                      <Star size={12} className="fill-white" />
                      <span>Rate &amp; Review</span>
                    </button>
                  )}
              </div>
            )}

            {mediaError && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200">
                <div className="flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0 text-amber-400" />
                  <span>{mediaError}</span>
                </div>
                <button
                  type="button"
                  onClick={dismissMediaError}
                  className="cursor-pointer font-bold text-amber-300 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {roomDetails.session.status === "completed" ||
          roomDetails.session.status === "cancelled" ? (
            <div
              className={`flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border bg-slate-900 p-8 text-center ${
                roomDetails.session.status === "cancelled"
                  ? "border-rose-500/30"
                  : "border-emerald-500/30"
              }`}
            >
              {roomDetails.session.status === "cancelled" ? (
                <XCircle size={44} className="text-rose-400" />
              ) : (
                <CheckCircle2 size={44} className="text-emerald-400" />
              )}
              <h2 className="text-xl font-extrabold text-white">
                {roomDetails.session.status === "cancelled"
                  ? "Session Cancelled"
                  : "Session Completed"}
              </h2>
              <p className="max-w-md text-xs text-slate-300">
                {roomDetails.session.status === "cancelled"
                  ? `This session with ${roomDetails.peer.fullName} has been cancelled.`
                  : `Thanks for attending this live 1-on-1 session with ${roomDetails.peer.fullName}.`}
              </p>

              {(roomDetails.session.assignedAiTopics?.length ?? 0) > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {roomDetails.session.assignedAiTopics?.map((ai) => (
                    <span
                      key={`${ai.topic}-${ai.assignedAt ?? ""}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200"
                    >
                      <Bot size={13} />
                      <span>
                        AI Interview: {ai.topic} ({ai.difficulty ?? "Standard"} ·{" "}
                        {ai.durationMinutes ?? 30}m)
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                {roomDetails.session.status === "completed" && !alreadyReviewed && (
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-600"
                  >
                    <Star size={14} className="fill-white" />
                    <span>
                      {roomDetails.viewerRole === "mentor"
                        ? "Review Student"
                        : "Rate & Review Mentor"}
                    </span>
                  </button>
                )}
                {roomDetails.session.status === "completed" &&
                  roomDetails.viewerRole === "mentor" && (
                    <button
                      type="button"
                      onClick={() => setShowAiModal(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <Bot size={14} />
                      <span>Assign AI Interview</span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => setShowReportModal(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                >
                  <ShieldAlert size={14} />
                  <span>Report Abuse</span>
                </button>
                <Link
                  to={backRoute}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-700"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid flex-1 grid-cols-1 items-center gap-4 md:grid-cols-2">
                <RoomVideoTile
                  stream={remoteStream}
                  displayName={roomDetails.peer.fullName}
                  roleLabel={peerRoleLabel}
                  muted={false}
                  cameraOn={peerMediaState.cameraEnabled}
                  micOn={peerMediaState.micEnabled}
                  screenSharing={peerMediaState.screenSharing}
                  waitingText={
                    peerPresent
                      ? peerMediaState.cameraEnabled
                        ? "Connecting video feed..."
                        : `${roomDetails.peer.fullName} turned camera off`
                      : `Waiting for ${roomDetails.peer.fullName} to join...`
                  }
                />

                <RoomVideoTile
                  stream={localStream}
                  displayName={`${selfName} (You)`}
                  roleLabel={roomDetails.viewerRole}
                  muted={true}
                  cameraOn={cameraEnabled}
                  micOn={micEnabled}
                  screenSharing={screenSharing}
                  waitingText={
                    localStream && localStream.getVideoTracks().length === 0
                      ? "Camera unavailable (audio/chat active)"
                      : "Your camera is off"
                  }
                />
              </div>

              {/* Floating Bottom Control Bar */}
              <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/95 px-5 py-3 shadow-xl">
                <button
                  type="button"
                  onClick={toggleMic}
                  title={micEnabled ? "Mute Microphone" : "Unmute Microphone"}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    micEnabled
                      ? "bg-slate-800 text-white hover:bg-slate-700"
                      : "bg-rose-600 text-white hover:bg-rose-700"
                  }`}
                >
                  {micEnabled ? <Mic size={15} /> : <MicOff size={15} />}
                  <span>{micEnabled ? "Mute" : "Unmute"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleCamera()}
                  title={cameraEnabled ? "Turn Off Camera" : "Turn On Camera"}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    cameraEnabled
                      ? "bg-slate-800 text-white hover:bg-slate-700"
                      : "bg-rose-600 text-white hover:bg-rose-700"
                  }`}
                >
                  {cameraEnabled ? <Video size={15} /> : <VideoOff size={15} />}
                  <span>{cameraEnabled ? "Camera On" : "Camera Off"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleScreenShare()}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    screenSharing
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-slate-800 text-white hover:bg-slate-700"
                  }`}
                >
                  <MonitorUp size={15} />
                  <span>{screenSharing ? "Stop Sharing" : "Share Screen"}</span>
                </button>

                {canCompleteSessionNow ? (
                  <button
                    type="button"
                    onClick={() => setShowCompleteModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={15} />
                    <span>End &amp; Complete Session</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300">
                    <Clock size={13} className="text-indigo-400" />
                    <span>
                      Mark Complete unlocks after {formatTime12h(roomDetails.session.endTime)}
                    </span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
                >
                  <XCircle size={15} />
                  <span>Cancel Session</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(backRoute)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                >
                  <PhoneOff size={15} />
                  <span>Leave Call</span>
                </button>
              </div>
            </>
          )}
        </main>

        {/* Right Interactive Sidebar */}
        <aside className="flex flex-col border-t border-slate-800 bg-slate-900 lg:border-t-0 lg:border-l">
          <div className="grid grid-cols-2 border-b border-slate-800 p-2">
            <button
              type="button"
              onClick={() => setSidebarTab("chat")}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                sidebarTab === "chat"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <MessageSquare size={14} />
              <span>Room Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("info")}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                sidebarTab === "info"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Info size={14} />
              <span>Session Info</span>
            </button>
          </div>

          {sidebarTab === "chat" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                <div className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-[11px] font-medium text-slate-400">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  <span>Encrypted peer-to-peer WebRTC room</span>
                </div>

                {chatMessages.length === 0 ? (
                  <p className="pt-8 text-center text-xs text-slate-500">
                    No messages yet. Say hello to {roomDetails.peer.fullName}!
                  </p>
                ) : (
                  chatMessages.map((msg) => {
                    const isMine = msg.senderId === currentUser?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                      >
                        <span className="mb-1 text-[10px] font-semibold text-slate-400">
                          {isMine ? "You" : msg.senderName} ·{" "}
                          {new Date(msg.sentAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isMine
                              ? "bg-indigo-600 text-white"
                              : "border border-slate-700 bg-slate-800 text-slate-100"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              <form
                onSubmit={(event) => void handleSendChat(event)}
                className="flex flex-col gap-2 border-t border-slate-800 p-3"
              >
                {chatError && <span className="text-[11px] text-rose-400">{chatError}</span>}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(event) => setChatDraft(event.target.value)}
                    placeholder={`Message ${roomDetails.peer.fullName}...`}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!chatDraft.trim()}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-4 p-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  {peerRoleLabel}
                </span>
                <div className="mt-3 flex items-center gap-3">
                  {roomDetails.peer.avatarUrl ? (
                    <img
                      src={roomDetails.peer.avatarUrl}
                      alt={roomDetails.peer.fullName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-extrabold text-indigo-300">
                      {getInitials(roomDetails.peer.fullName)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                      <span>{roomDetails.peer.fullName}</span>
                      {roomDetails.peer.isVerifiedMentor && (
                        <BadgeCheck size={15} className="text-indigo-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{roomDetails.peer.reputationScore} XP</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-indigo-400" />
                  <span>{formatDate(roomDetails.session.scheduledDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-indigo-400" />
                  <span>
                    {formatTime12h(roomDetails.session.startTime)} –{" "}
                    {formatTime12h(roomDetails.session.endTime)} (
                    {roomDetails.session.durationMinutes}m)
                  </span>
                </div>
                {roomDetails.session.studentNote && (
                  <p className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-slate-300">
                    <strong>Note:</strong> {roomDetails.session.studentNote}
                  </p>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {showCompleteModal && modalSession && (
        <CompleteSessionModal
          session={modalSession}
          peer={roomDetails.peer}
          peerRoleLabel={peerRoleLabel}
          onClose={() => setShowCompleteModal(false)}
          onCompleted={(updated) => {
            notifySessionEnded("completed");
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Session "${updated.topic}" marked as completed!`);
            if (!alreadyReviewed) {
              setShowReviewModal(true);
            }
          }}
        />
      )}

      {showReviewModal && modalSession && (
        <SubmitReviewModal
          session={modalSession}
          peer={roomDetails.peer}
          viewerRole={roomDetails.viewerRole}
          onClose={() => setShowReviewModal(false)}
          onSubmitted={(review) => {
            setHasSubmittedReview(true);
            setNotice(`Thank you! Submitted your ${review.rating}-star review.`);
            if (roomDetails.viewerRole === "mentor") {
              setShowAiModal(true);
            }
          }}
        />
      )}

      {showAiModal && modalSession && roomDetails.viewerRole === "mentor" && (
        <AssignAiInterviewModal
          session={modalSession}
          student={roomDetails.peer}
          onClose={() => setShowAiModal(false)}
          onAssigned={(updated) => {
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Assigned AI mock interview to ${roomDetails.peer.fullName}!`);
          }}
        />
      )}

      {showCancelModal && modalSession && (
        <RejectSessionModal
          session={modalSession}
          peer={roomDetails.peer}
          mode="cancel"
          onClose={() => setShowCancelModal(false)}
          onCompleted={(updated) => {
            notifySessionEnded("cancelled");
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Session "${updated.topic}" has been cancelled.`);
          }}
        />
      )}

      {showReportModal && modalSession && (
        <ReportAbuseModal
          session={modalSession}
          peer={roomDetails.peer}
          onClose={() => setShowReportModal(false)}
          onReported={() => {
            setNotice(`Abuse report submitted for "${roomDetails.session.topic}".`);
          }}
        />
      )}
    </div>
  );
};
