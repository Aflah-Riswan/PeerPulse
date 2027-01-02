import axios from "axios";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Radio,
  RefreshCw,
  ShieldAlert,
  Star,
  Video,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppLayout } from "../../components/layouts/AppLayout";
import { AssignAiInterviewModal } from "../../components/sessions/AssignAiInterviewModal";
import { CompleteSessionModal } from "../../components/sessions/CompleteSessionModal";
import { RejectSessionModal } from "../../components/sessions/RejectSessionModal";
import { ReportAbuseModal } from "../../components/sessions/ReportAbuseModal";
import { SessionNotesModal } from "../../components/sessions/SessionNotesModal";
import { SubmitReviewModal } from "../../components/sessions/SubmitReviewModal";
import { ROUTES } from "../../constants/routes.constants";
import { useSessionEndClock } from "../../hooks/useSessionEndClock";
import { sessionBookingService } from "../../services/session-booking.service";
import type { LiveRoomDetails } from "../../types/my-learnings.types";
import { getErrorMessage } from "../../utils/error.utils";
import { formatDate, getInitials } from "../../utils/format.utils";
import { canCompleteLiveSession, toLiveModalSession } from "../../utils/live-room.utils";
import { formatTime12h } from "../../utils/schedule.utils";

const formatCountdown = (totalSeconds: number): string => {
  if (totalSeconds <= 0) return "0s";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
};

export const LiveRoomPage = () => {
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [roomDetails, setRoomDetails] = useState<LiveRoomDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [hasSubmittedReview, setHasSubmittedReview] = useState(false);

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
  const canCancelRoom = Boolean(
    roomDetails &&
    (roomDetails.session.status === "pending" ||
      roomDetails.session.status === "scheduled" ||
      roomDetails.session.status === "live"),
  );

  const effectiveError = !sessionId ? "Missing session ID." : error;
  const effectiveLoading = Boolean(sessionId) && isLoading;

  const fetchRoomDetails = useCallback(async () => {
    if (!sessionId) return;

    setIsLoading(true);
    setError(null);
    try {
      const data = await sessionBookingService.getLiveRoomDetails(sessionId);
      setRoomDetails(data);
      setSecondsLeft(data.joinWindow.secondsUntilOpen);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load live room details."));
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;

    const controller = new AbortController();
    const loadInitialRoom = async () => {
      try {
        const data = await sessionBookingService.getLiveRoomDetails(
          sessionId,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setRoomDetails(data);
        setSecondsLeft(data.joinWindow.secondsUntilOpen);
        setError(null);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err, "Failed to load live room details."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialRoom();
    return () => controller.abort();
  }, [sessionId]);

  const isCountdownActive = secondsLeft > 0;

  useEffect(() => {
    if (!isCountdownActive) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isCountdownActive]);

  useEffect(() => {
    if (
      !sessionId ||
      secondsLeft > 0 ||
      !roomDetails ||
      roomDetails.joinWindow.canJoinNow ||
      roomDetails.session.status !== "scheduled" ||
      roomDetails.joinWindow.secondsUntilOpen <= 0
    ) {
      return;
    }

    const controller = new AbortController();
    const syncRoomWhenReady = async () => {
      try {
        const data = await sessionBookingService.getLiveRoomDetails(
          sessionId,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setRoomDetails(data);
        setSecondsLeft(data.joinWindow.secondsUntilOpen);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
      }
    };

    const delayTimer = window.setTimeout(() => {
      void syncRoomWhenReady();
    }, 300);

    return () => {
      window.clearTimeout(delayTimer);
      controller.abort();
    };
  }, [sessionId, secondsLeft, roomDetails]);

  const handleJoinRoom = async () => {
    if (!sessionId) return;
    setJoinError(null);
    setIsJoining(true);
    try {
      const joined = await sessionBookingService.joinLiveRoom(sessionId);
      setRoomDetails(joined);
      setSecondsLeft(joined.joinWindow.secondsUntilOpen);
      navigate(`/live-session/${sessionId}`);
    } catch (err) {
      setJoinError(getErrorMessage(err, "Unable to enter the live room."));
    } finally {
      setIsJoining(false);
    }
  };

  const backRoute =
    roomDetails?.viewerRole === "mentor" ? ROUTES.MY_TEACHINGS : ROUTES.MY_LEARNINGS;
  const backLabel =
    roomDetails?.viewerRole === "mentor" ? "Back to My Teachings" : "Back to My Learnings";
  const peerRoleLabel = roomDetails?.viewerRole === "mentor" ? "Student" : "Mentor";

  const modalSession = toLiveModalSession(roomDetails, hasSubmittedReview);

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backRoute}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft size={14} />
          <span>{backLabel}</span>
        </Link>

        <button
          type="button"
          onClick={() => void fetchRoomDetails()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
        >
          <RefreshCw size={13} />
          <span>Refresh Room Status</span>
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {effectiveLoading ? (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-medium text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-indigo-500" />
          <span>Checking live room schedule and access...</span>
        </div>
      ) : effectiveError || !roomDetails ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle size={19} className="shrink-0" />
            <span>{effectiveError ?? "Live room details are unavailable."}</span>
          </div>
          <Link
            to={ROUTES.MY_LEARNINGS}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Go to My Learnings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          {/* Main Stage */}
          <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700">
                    {roomDetails.session.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${
                      roomDetails.session.status === "live"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : roomDetails.session.status === "completed"
                          ? "border-purple-200 bg-purple-50 text-purple-700"
                          : "border-indigo-200 bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {roomDetails.session.status === "live" && (
                      <Radio size={12} className="animate-pulse" />
                    )}
                    <span>{roomDetails.session.status}</span>
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                  {roomDetails.session.topic}
                </h1>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Room ID: <span className="font-mono text-slate-700">{roomDetails.liveRoomId}</span>
                </p>
              </div>

              <div className="flex flex-col items-end gap-1 text-right text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-slate-800">
                  <Calendar size={14} className="text-indigo-500" />
                  {formatDate(roomDetails.session.scheduledDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="text-indigo-500" />
                  {formatTime12h(roomDetails.session.startTime)} –{" "}
                  {formatTime12h(roomDetails.session.endTime)} ({roomDetails.session.durationMinutes}m)
                </span>
              </div>
            </div>

            {joinError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={16} className="shrink-0" />
                <span>{joinError}</span>
              </div>
            )}

            {roomDetails.session.status === "completed" ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-10 text-center">
                <CheckCircle2 size={38} className="text-emerald-600" />
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Session Completed</h2>
                  <p className="mt-1 max-w-md text-xs text-slate-600">
                    This 1-on-1 session has finished. You can submit your review or view session
                    details below.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {!alreadyReviewed && (
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600"
                    >
                      <Star size={14} className="fill-white text-white" />
                      <span>
                        {roomDetails.viewerRole === "mentor"
                          ? "Review Student"
                          : "Rate & Review Mentor"}
                      </span>
                    </button>
                  )}
                  {roomDetails.viewerRole === "mentor" && (
                    <button
                      type="button"
                      onClick={() => setShowAiModal(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                      <Bot size={14} />
                      <span>Assign AI Interview</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50"
                  >
                    <ShieldAlert size={14} />
                    <span>Report Abuse</span>
                  </button>
                  <Link
                    to={backRoute}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    {backLabel}
                  </Link>
                </div>
              </div>
            ) : !roomDetails.joinWindow.canJoinNow ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Clock size={26} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {canCompleteSessionNow ? "Session Time Completed" : "Waiting Room"}
                  </h2>
                  <p className="mt-1 max-w-md text-sm font-medium text-slate-600">
                    {roomDetails.joinWindow.reason}
                  </p>
                </div>
                {secondsLeft > 0 && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-extrabold text-indigo-700">
                    Opens in {formatCountdown(secondsLeft)}
                  </div>
                )}
                {canCompleteSessionNow && (
                  <button
                    type="button"
                    onClick={() => setShowCompleteModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={14} />
                    <span>Mark Complete</span>
                  </button>
                )}
              </div>
            ) : roomDetails.session.status === "scheduled" ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/60 px-6 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
                  <Video size={26} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Live Room is Ready</h2>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                    You are within the 5-minute entry window. Click below to start the session and
                    enter the room with {roomDetails.peer.fullName}.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isJoining}
                  onClick={() => void handleJoinRoom()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isJoining ? <Loader2 size={16} className="animate-spin" /> : <Video size={16} />}
                  <span>{isJoining ? "Entering Room..." : "Enter Live Room"}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    <Radio size={13} className="animate-pulse" />
                    <span>Session Active · {roomDetails.viewerRole.toUpperCase()}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Connected to Room {roomDetails.liveRoomId}
                  </span>
                </div>

                <div className="flex min-h-[160px] flex-col items-center justify-center gap-4 rounded-xl border border-slate-700 bg-slate-800/70 p-6 text-center">
                  <Video size={34} className="text-indigo-400" />
                  <h2 className="text-base font-bold text-white">
                    Live Session Active with {roomDetails.peer.fullName}
                  </h2>
                  <p className="max-w-md text-xs leading-relaxed text-slate-300">
                    Your 1-on-1 room is live now. Open the dedicated full-screen live session
                    workspace for WebRTC video, screen sharing, and live chat.
                  </p>
                  <Link
                    to={`/live-session/${roomDetails.session.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
                  >
                    <Video size={14} />
                    <span>Open Live Session</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowNotesModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-100 transition hover:bg-slate-700"
                  >
                    <FileText size={14} />
                    <span>Session Notes</span>
                  </button>
                  {canCompleteSessionNow ? (
                    <button
                      type="button"
                      onClick={() => setShowCompleteModal(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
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
                </div>
              </div>
            )}
          </section>

          {/* Right Sidebar: Peer & Session Summary */}
          <aside className="flex flex-col gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                {peerRoleLabel} in this session
              </span>
              <div className="mt-3 flex items-center gap-3">
                {roomDetails.peer.avatarUrl ? (
                  <img
                    src={roomDetails.peer.avatarUrl}
                    alt={roomDetails.peer.fullName}
                    className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-700">
                    {getInitials(roomDetails.peer.fullName)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-slate-900">
                      {roomDetails.peer.fullName}
                    </span>
                    {roomDetails.peer.isVerifiedMentor && (
                      <BadgeCheck size={15} className="shrink-0 text-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {roomDetails.peer.averageRating > 0
                      ? `${roomDetails.peer.averageRating.toFixed(1)}★ · `
                      : ""}
                    {roomDetails.peer.reputationScore} XP
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
                  Session Details
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNotesModal(true)}
                  className="cursor-pointer text-xs font-bold text-indigo-600 hover:underline"
                >
                  Open Notes
                </button>
              </div>
              {roomDetails.session.studentNote && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <strong>Student Note:</strong> {roomDetails.session.studentNote}
                </div>
              )}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                <strong>Your Role:</strong>{" "}
                <span className="capitalize">{roomDetails.viewerRole}</span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                <strong>Pricing:</strong>{" "}
                {roomDetails.session.pricingType === "free"
                  ? "Free Exchange"
                  : `₹${roomDetails.session.feeAmountInr}`}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {canCancelRoom && (
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <XCircle size={13} />
                    <span>Cancel Session</span>
                  </button>
                )}
                {roomDetails.session.status !== "pending" &&
                  roomDetails.session.status !== "rejected" && (
                    <button
                      type="button"
                      onClick={() => setShowReportModal(true)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                    >
                      <ShieldAlert size={13} />
                      <span>Report Abuse</span>
                    </button>
                  )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {showCompleteModal && modalSession && roomDetails && (
        <CompleteSessionModal
          session={modalSession}
          peer={roomDetails.peer}
          peerRoleLabel={peerRoleLabel}
          onClose={() => setShowCompleteModal(false)}
          onCompleted={(updated) => {
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Session "${updated.topic}" marked as completed!`);
            if (!alreadyReviewed) {
              setShowReviewModal(true);
            }
          }}
        />
      )}

      {showNotesModal && modalSession && roomDetails && (
        <SessionNotesModal
          session={modalSession}
          peer={roomDetails.peer}
          peerRoleLabel={peerRoleLabel}
          viewerRole={roomDetails.viewerRole}
          onClose={() => setShowNotesModal(false)}
          onNotesSaved={(updated) => {
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Session notes saved for "${updated.topic}".`);
          }}
        />
      )}

      {showReviewModal && modalSession && roomDetails && (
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

      {showAiModal && modalSession && roomDetails && roomDetails.viewerRole === "mentor" && (
        <AssignAiInterviewModal
          session={modalSession}
          student={roomDetails.peer}
          onClose={() => setShowAiModal(false)}
          onAssigned={(updated) => {
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`AI interview assigned to ${roomDetails.peer.fullName}!`);
          }}
        />
      )}

      {showCancelModal && modalSession && roomDetails && (
        <RejectSessionModal
          session={modalSession}
          peer={roomDetails.peer}
          mode="cancel"
          onClose={() => setShowCancelModal(false)}
          onCompleted={(updated) => {
            setRoomDetails((prev) => (prev ? { ...prev, session: updated } : prev));
            setNotice(`Session "${updated.topic}" has been cancelled.`);
          }}
        />
      )}

      {showReportModal && modalSession && roomDetails && (
        <ReportAbuseModal
          session={modalSession}
          peer={roomDetails.peer}
          onClose={() => setShowReportModal(false)}
          onReported={() => {
            setNotice(`Abuse report submitted for "${roomDetails.session.topic}".`);
          }}
        />
      )}
    </AppLayout>
  );
};
