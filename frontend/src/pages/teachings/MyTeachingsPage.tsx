import {
  AlertCircle,
  ArrowRight,
  BellRing,
  Bot,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  History,
  Hourglass,
  Loader2,
  PlusCircle,
  Presentation,
  RefreshCw,
  Send,
  ShieldAlert,
  Star,
  Video,
  Wallet,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PaginationControls } from "../../components/common/PaginationControls";
import { SessionStatCard } from "../../components/common/SessionStatCard";
import { AppLayout } from "../../components/layouts/AppLayout";
import { AcceptScheduleModal } from "../../components/sessions/AcceptScheduleModal";
import { AssignAiInterviewModal } from "../../components/sessions/AssignAiInterviewModal";
import { CompleteSessionModal } from "../../components/sessions/CompleteSessionModal";
import { ReactivateCancelledSessionModal } from "../../components/sessions/ReactivateCancelledSessionModal";
import { RejectSessionModal } from "../../components/sessions/RejectSessionModal";
import { ReportAbuseModal } from "../../components/sessions/ReportAbuseModal";
import { SessionCard } from "../../components/sessions/SessionCard";
import { SessionNotesModal } from "../../components/sessions/SessionNotesModal";
import { SubmitReviewModal } from "../../components/sessions/SubmitReviewModal";
import { OwnListingSideCard } from "../../components/skill-exchange/OwnListingSideCard";
import { PostListingModal } from "../../components/skill-exchange/PostListingModal";
import { ProMentorTrackerCard } from "../../components/teachings/ProMentorTrackerCard";
import { RecentAppreciationsCard } from "../../components/teachings/RecentAppreciationsCard";
import { ROUTES } from "../../constants/routes.constants";
import { useMyTeachings, type TeachingsTab } from "../../hooks/useMyTeachings";
import { useSessionEndClock } from "../../hooks/useSessionEndClock";
import { useSkillCategories } from "../../hooks/useSkillCategories";
import type { TeachingSessionItem } from "../../types/my-teachings.types";
import type { SkillListingItem, SkillListingStatus } from "../../types/skill-listing.types";
import { formatCurrency } from "../../utils/format.utils";
import { hasSessionEnded } from "../../utils/schedule.utils";

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; listing: SkillListingItem }
  | null;

export const MyTeachingsPage = () => {
  const [activeTab, setActiveTab] = useState<TeachingsTab>("upcoming");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sessionPage, setSessionPage] = useState(1);
  const [offerPage, setOfferPage] = useState(1);
  const [offerStatus, setOfferStatus] = useState<SkillListingStatus | "all">("all");
  const [appreciationsPage, setAppreciationsPage] = useState(1);

  const [modalState, setModalState] = useState<ModalState>(null);
  const [selectedSession, setSelectedSession] = useState<TeachingSessionItem | null>(null);
  const [acceptTarget, setAcceptTarget] = useState<TeachingSessionItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{
    session: TeachingSessionItem;
    mode: "reject" | "cancel";
  } | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<TeachingSessionItem | null>(null);
  const [completeTarget, setCompleteTarget] = useState<TeachingSessionItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<TeachingSessionItem | null>(null);
  const [aiTarget, setAiTarget] = useState<TeachingSessionItem | null>(null);
  const [reportTarget, setReportTarget] = useState<TeachingSessionItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { categories: activeCategories } = useSkillCategories();
  const {
    summary,
    isSummaryLoading,
    sessions,
    sessionsPagination,
    isSessionsLoading,
    sessionsError,
    offers,
    offersPagination,
    isOffersLoading,
    offersError,
    appreciations,
    appreciationsPagination,
    isAppreciationsLoading,
    appreciationsError,
    busyOfferId,
    actionError,
    clearActionError,
    toggleOfferStatus,
    deleteOffer,
    refetchAll,
  } = useMyTeachings({
    tab: activeTab,
    category: categoryFilter,
    sessionPage,
    offerPage,
    offerStatus,
    appreciationsPage,
  });

  const nowMs = useSessionEndClock(sessions);

  const handleCreated = (listing: SkillListingItem) => {
    setNotice(
      listing.type === "teach"
        ? `Teaching offer "${listing.topic}" posted to Skill Exchange.`
        : `Learning request "${listing.topic}" posted to Skill Exchange.`,
    );
  };

  const handleUpdated = (listing: SkillListingItem) => {
    setNotice(`Teaching offer "${listing.topic}" updated.`);
  };

  const handleToggleOfferStatus = async (listing: SkillListingItem) => {
    const ok = await toggleOfferStatus(listing);
    if (!ok) return;
    setNotice(
      listing.status === "open"
        ? `Teaching offer "${listing.topic}" paused.`
        : `Teaching offer "${listing.topic}" reopened.`,
    );
  };

  const handleDeleteOffer = async (offerId: string) => {
    const ok = await deleteOffer(offerId);
    if (!ok) return;
    setNotice("Teaching offer deleted.");
  };

  const freeCount = summary?.freeSessionsTaughtCount ?? 0;
  const freeTarget = summary?.freeSessionTarget ?? 3;
  const proProgress =
    freeTarget > 0 ? Math.min(100, Math.round((freeCount / freeTarget) * 100)) : 0;
  const remainingFree = Math.max(0, freeTarget - freeCount);

  const averageRating = summary?.averageRating ?? 0;
  const totalReviews = summary?.totalReviewsCount ?? 0;
  const pendingCount = summary?.pendingRequestsCount ?? 0;

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-500/8 via-purple-500/8 to-emerald-500/5 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
            <Presentation size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              My Teaching Hub
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Manage your 1-on-1 teaching schedule, incoming student requests, published offers, and
              student feedback.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalState({ mode: "create" })}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          <span>Create Teaching Offer</span>
        </button>
      </section>

      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{notice}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.SKILL_EXCHANGE}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
            >
              <span>View in Skill Exchange</span>
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={clearActionError}
            className="cursor-pointer text-xs font-bold text-rose-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4-Card Real Stats Row */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SessionStatCard
          icon={<GraduationCap size={20} />}
          iconWrapClass="bg-indigo-50 text-indigo-600"
          badgeText={summary?.isProUnlocked ? "Pro Unlocked" : `${proProgress}% to Pro`}
          badgeClass={
            summary?.isProUnlocked
              ? "bg-emerald-50 text-emerald-700"
              : "bg-indigo-50 text-indigo-700"
          }
          value={`${freeCount} / ${freeTarget}`}
          label="Free Sessions Taught"
          progressPercent={proProgress}
          subtext={
            summary?.isProUnlocked
              ? "Pro Mentor threshold completed."
              : `${remainingFree} more free ${remainingFree === 1 ? "session" : "sessions"} to unlock Pro Mentor.`
          }
          isLoading={isSummaryLoading}
        />

        <SessionStatCard
          icon={<Star size={20} />}
          iconWrapClass="bg-amber-50 text-amber-600"
          badgeText={averageRating >= 4.5 ? "Target Met" : "Target 4.5+"}
          badgeClass={
            averageRating >= 4.5
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-800"
          }
          value={averageRating > 0 ? averageRating.toFixed(1) : "—"}
          valueUnit={averageRating > 0 ? "★" : undefined}
          label="Average Student Rating"
          subtext={
            totalReviews > 0
              ? `Across ${totalReviews} verified student ${totalReviews === 1 ? "review" : "reviews"}.`
              : "No student ratings received yet."
          }
          isLoading={isSummaryLoading}
        />

        <SessionStatCard
          icon={<Wallet size={20} />}
          iconWrapClass="bg-slate-100 text-slate-700"
          badgeText={summary?.isProUnlocked ? "Pro Active" : "Free Stage"}
          badgeClass={
            summary?.isProUnlocked ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
          }
          value={formatCurrency(summary?.walletEarningsInr ?? 0)}
          label="Released Session Earnings"
          subtext={
            summary?.isProUnlocked
              ? "Cumulative released escrow earnings from paid sessions."
              : "Unlock Pro Mentor to earn from paid teaching offers."
          }
          isLoading={isSummaryLoading}
        />

        <SessionStatCard
          icon={<Hourglass size={20} />}
          iconWrapClass="bg-emerald-50 text-emerald-600"
          badgeText={pendingCount > 0 ? `Review (${pendingCount})` : "Up to date"}
          badgeClass={
            pendingCount > 0 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"
          }
          value={`${pendingCount}`}
          valueUnit="Pending"
          label="Student Booking Requests"
          subtext={
            pendingCount > 0
              ? `${pendingCount} ${pendingCount === 1 ? "student waiting" : "students waiting"} for confirmation.`
              : "No pending student session requests."
          }
          onBadgeClick={() => {
            setActiveTab("requests");
            setSessionPage(1);
          }}
          isLoading={isSummaryLoading}
        />
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[3fr_2fr]">
        {/* Left Column: Schedule, Requests & History */}
        <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("upcoming");
                  setSessionPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "upcoming"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <CalendarCheck size={16} />
                <span>Upcoming Classes</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "upcoming" ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {summary?.upcomingClassesCount ?? 0}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("requests");
                  setSessionPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "requests"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <BellRing size={16} />
                <span>Student Requests</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "requests"
                      ? "bg-white/20 text-white"
                      : pendingCount > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-white text-slate-700"
                  }`}
                >
                  {pendingCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("sent-offers");
                  setSessionPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "sent-offers"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Send size={15} />
                <span>Sent Offers</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "sent-offers" ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {summary?.sentOffersCount ?? 0}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("past");
                  setSessionPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "past"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <History size={16} />
                <span>Past Sessions</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "past" ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {summary?.pastSessionsCount ?? 0}
                </span>
              </button>
            </div>

            <select
              aria-label="Filter by Category"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setSessionPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Categories</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {isSessionsLoading ? (
            <div className="flex min-h-[220px] items-center justify-center text-sm font-medium text-slate-500">
              <Loader2 size={20} className="mr-2 animate-spin text-indigo-500" />
              <span>Loading teaching sessions...</span>
            </div>
          ) : sessionsError ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm font-medium text-rose-700">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0" />
                <span>{sessionsError}</span>
              </div>
              <button
                type="button"
                onClick={refetchAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <RefreshCw size={13} />
                <span>Retry</span>
              </button>
            </div>
          ) : sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
              {activeTab === "upcoming" ? (
                <CalendarCheck size={30} className="text-slate-300" />
              ) : activeTab === "requests" ? (
                <BellRing size={30} className="text-slate-300" />
              ) : activeTab === "sent-offers" ? (
                <Send size={30} className="text-slate-300" />
              ) : (
                <History size={30} className="text-slate-300" />
              )}
              <h3 className="text-base font-bold text-slate-800">
                {activeTab === "upcoming"
                  ? "No upcoming teaching classes"
                  : activeTab === "requests"
                    ? "No incoming student requests"
                    : activeTab === "sent-offers"
                      ? "No pending teaching offers sent"
                      : "No past teaching sessions yet"}
              </h3>
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                {activeTab === "upcoming"
                  ? "Confirmed upcoming 1-on-1 teaching sessions will appear here."
                  : activeTab === "requests"
                    ? "Students who request to book your teaching offers will show up here for review."
                    : activeTab === "sent-offers"
                      ? "Teaching offers you propose to learners in Skill Exchange appear here while awaiting confirmation."
                      : "Your completed or past teaching sessions and student reviews will appear here."}
              </p>
              <button
                type="button"
                onClick={() => setModalState({ mode: "create" })}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <PlusCircle size={13} />
                <span>Create Teaching Offer</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  peer={session.student}
                  peerRoleLabel="Student"
                  viewerRole="mentor"
                  onViewDetails={() => setSelectedSession(session)}
                  onCardClick={
                    activeTab === "past" && session.status === "cancelled"
                      ? () => setReactivateTarget(session)
                      : undefined
                  }
                  footerExtra={
                    activeTab === "requests" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRejectTarget({ session, mode: "reject" })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <XCircle size={13} />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAcceptTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700"
                        >
                          <CalendarCheck size={13} />
                          <span>Accept &amp; Schedule</span>
                        </button>
                      </div>
                    ) : activeTab === "sent-offers" ? (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-semibold text-amber-700">
                          Awaiting student confirmation
                        </span>
                        <button
                          type="button"
                          onClick={() => setRejectTarget({ session, mode: "cancel" })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <XCircle size={13} />
                          <span>Withdraw Offer</span>
                        </button>
                      </div>
                    ) : activeTab === "upcoming" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-indigo-700">
                          Room: {session.liveRoomId || "Assigned on start"}
                        </span>
                        {(session.status === "scheduled" || session.status === "live") && (
                          <>
                            <Link
                              to={
                                session.status === "live"
                                  ? `/live-session/${session.id}`
                                  : `/live-room/${session.id}`
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                            >
                              <Video size={13} />
                              <span>{session.status === "live" ? "Join Live" : "Live Room"}</span>
                            </Link>
                            {hasSessionEnded(session, nowMs) && (
                              <button
                                type="button"
                                onClick={() => setCompleteTarget(session)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700"
                              >
                                <CheckCircle2 size={13} />
                                <span>Mark Complete</span>
                              </button>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setRejectTarget({ session, mode: "cancel" })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <XCircle size={13} />
                          <span>Cancel Session</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <ShieldAlert size={13} />
                          <span>Report</span>
                        </button>
                      </div>
                    ) : activeTab === "past" && session.status === "completed" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {session.hasMentorReviewed ? (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={13} />
                            <span>Reviewed Student</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReviewTarget(session)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-amber-600"
                          >
                            <Star size={13} className="fill-white text-white" />
                            <span>Review Student</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setAiTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                        >
                          <Bot size={13} />
                          <span>Assign AI Interview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <ShieldAlert size={13} />
                          <span>Report</span>
                        </button>
                      </div>
                    ) : activeTab === "past" && session.status === "cancelled" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReactivateTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                        >
                          <RefreshCw size={13} />
                          <span>Activate / Reschedule</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportTarget(session)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <ShieldAlert size={13} />
                          <span>Report</span>
                        </button>
                      </div>
                    ) : null
                  }
                />
              ))}

              <PaginationControls
                pagination={sessionsPagination}
                itemLabel="sessions"
                onPageChange={(nextPage) => setSessionPage(nextPage)}
              />
            </div>
          )}
        </section>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <ProMentorTrackerCard summary={summary} />

          <OwnListingSideCard
            listingType="teach"
            title="My Teaching Offers"
            subtitle="Teaching posts you published"
            icon={<Presentation size={18} />}
            iconBgClass="bg-purple-50 text-purple-600"
            listings={offers}
            pagination={offersPagination}
            isLoading={isOffersLoading}
            error={offersError}
            busyId={busyOfferId}
            statusFilter={offerStatus}
            onStatusFilterChange={(status) => {
              setOfferStatus(status);
              setOfferPage(1);
            }}
            onPageChange={(nextPage) => setOfferPage(nextPage)}
            onRetry={refetchAll}
            onNewClick={() => setModalState({ mode: "create" })}
            onEditClick={(listing) => setModalState({ mode: "edit", listing })}
            onToggleStatus={handleToggleOfferStatus}
            onDelete={handleDeleteOffer}
          />

          <RecentAppreciationsCard
            appreciations={appreciations}
            pagination={appreciationsPagination}
            totalReviewsCount={totalReviews}
            isLoading={isAppreciationsLoading}
            error={appreciationsError}
            onPageChange={(nextPage) => setAppreciationsPage(nextPage)}
            onRetry={refetchAll}
          />
        </div>
      </div>

      {modalState && (
        <PostListingModal
          initialType="teach"
          editingListing={modalState.mode === "edit" ? modalState.listing : null}
          onClose={() => setModalState(null)}
          onCreated={handleCreated}
          onUpdated={handleUpdated}
        />
      )}

      {selectedSession && (
        <SessionNotesModal
          session={selectedSession}
          peer={selectedSession.student}
          peerRoleLabel="Student"
          viewerRole="mentor"
          onClose={() => setSelectedSession(null)}
          onNotesSaved={(updated) => {
            setSelectedSession((prev) =>
              prev && prev.id === updated.id
                ? { ...prev, sessionNotes: updated.sessionNotes }
                : prev,
            );
            refetchAll();
            setNotice(`Session notes saved for "${updated.topic}".`);
          }}
        />
      )}

      {acceptTarget && (
        <AcceptScheduleModal
          session={acceptTarget}
          peer={acceptTarget.student}
          peerRoleLabel="Student"
          onClose={() => setAcceptTarget(null)}
          onAccepted={(details) => {
            setActiveTab("upcoming");
            setSessionPage(1);
            setNotice(
              `Session "${details.topic}" accepted and scheduled for ${details.scheduledDate} at ${details.startTime}.`,
            );
          }}
        />
      )}

      {rejectTarget && (
        <RejectSessionModal
          session={rejectTarget.session}
          peer={rejectTarget.session.student}
          mode={rejectTarget.mode}
          onClose={() => setRejectTarget(null)}
          onCompleted={(details) => {
            setNotice(
              rejectTarget.mode === "reject"
                ? `Rejected request for "${details.topic}".`
                : `Session "${details.topic}" cancelled.`,
            );
          }}
        />
      )}

      {reactivateTarget && (
        <ReactivateCancelledSessionModal
          session={reactivateTarget}
          peer={reactivateTarget.student}
          peerRoleLabel="Student"
          viewerRole="mentor"
          onClose={() => setReactivateTarget(null)}
          onReactivated={(result) => {
            refetchAll();
            setActiveTab("sent-offers");
            setSessionPage(1);
            setNotice(
              `Session "${result.session.topic}" moved to Sent Offers for ${result.session.scheduledDate} at ${result.session.startTime}.`,
            );
          }}
        />
      )}

      {completeTarget && (
        <CompleteSessionModal
          session={completeTarget}
          peer={completeTarget.student}
          peerRoleLabel="Student"
          onClose={() => setCompleteTarget(null)}
          onCompleted={(details) => {
            const completedSession = completeTarget;
            refetchAll();
            setActiveTab("past");
            setSessionPage(1);
            setNotice(
              `Session "${details.topic}" marked completed! Rate ${completedSession.student.fullName}'s grasp and assign an AI interview next.`,
            );
            setReviewTarget({
              ...completedSession,
              status: "completed",
              sessionNotes: details.sessionNotes,
            });
          }}
        />
      )}

      {reviewTarget && (
        <SubmitReviewModal
          session={reviewTarget}
          peer={reviewTarget.student}
          viewerRole="mentor"
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => {
            const reviewedSession = reviewTarget;
            refetchAll();
            setNotice(
              `Student review saved for ${reviewedSession.student.fullName}. Configure their AI mock interview below.`,
            );
            setAiTarget(reviewedSession);
          }}
        />
      )}

      {aiTarget && (
        <AssignAiInterviewModal
          session={aiTarget}
          student={aiTarget.student}
          onClose={() => setAiTarget(null)}
          onAssigned={(updated) => {
            refetchAll();
            setNotice(
              `Assigned AI Interview (${updated.assignedAiTopics?.[updated.assignedAiTopics.length - 1]?.topic ?? updated.topic}) to ${aiTarget.student.fullName}.`,
            );
          }}
        />
      )}

      {reportTarget && (
        <ReportAbuseModal
          session={reportTarget}
          peer={reportTarget.student}
          onClose={() => setReportTarget(null)}
          onReported={() => {
            refetchAll();
            setNotice(`Abuse report submitted for "${reportTarget.topic}".`);
          }}
        />
      )}
    </AppLayout>
  );
};
