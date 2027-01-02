import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Brain,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HandHelping,
  Handshake,
  History,
  Loader2,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Video,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ComingSoonCard } from "../../components/common/ComingSoonCard";
import { DashboardCard } from "../../components/common/DashboardCard";
import { PaginationControls } from "../../components/common/PaginationControls";
import { SessionStatCard } from "../../components/common/SessionStatCard";
import { AppLayout } from "../../components/layouts/AppLayout";
import { FavoriteMentorsCard } from "../../components/learnings/FavoriteMentorsCard";
import { AcceptScheduleModal } from "../../components/sessions/AcceptScheduleModal";
import { CompleteSessionModal } from "../../components/sessions/CompleteSessionModal";
import { ReactivateCancelledSessionModal } from "../../components/sessions/ReactivateCancelledSessionModal";
import { RejectSessionModal } from "../../components/sessions/RejectSessionModal";
import { ReportAbuseModal } from "../../components/sessions/ReportAbuseModal";
import { SessionCard } from "../../components/sessions/SessionCard";
import { SessionNotesModal } from "../../components/sessions/SessionNotesModal";
import { SubmitReviewModal } from "../../components/sessions/SubmitReviewModal";
import { OwnListingSideCard } from "../../components/skill-exchange/OwnListingSideCard";
import { PostListingModal } from "../../components/skill-exchange/PostListingModal";
import { ROUTES } from "../../constants/routes.constants";
import { useMyLearnings, type LearningsTab } from "../../hooks/useMyLearnings";
import { useSessionEndClock } from "../../hooks/useSessionEndClock";
import { useSkillCategories } from "../../hooks/useSkillCategories";
import type { LearningSessionItem } from "../../types/my-learnings.types";
import type { SkillListingItem, SkillListingStatus } from "../../types/skill-listing.types";
import { hasSessionEnded } from "../../utils/schedule.utils";

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; listing: SkillListingItem }
  | null;

export const MyLearningsPage = () => {
  const [activeTab, setActiveTab] = useState<LearningsTab>("upcoming");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sessionPage, setSessionPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);
  const [requestStatus, setRequestStatus] = useState<SkillListingStatus | "all">("all");

  const [modalState, setModalState] = useState<ModalState>(null);
  const [selectedSession, setSelectedSession] = useState<LearningSessionItem | null>(null);
  const [acceptTarget, setAcceptTarget] = useState<LearningSessionItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{
    session: LearningSessionItem;
    mode: "decline" | "cancel";
  } | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<LearningSessionItem | null>(null);
  const [completeTarget, setCompleteTarget] = useState<LearningSessionItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<LearningSessionItem | null>(null);
  const [reportTarget, setReportTarget] = useState<LearningSessionItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { categories: activeCategories } = useSkillCategories();
  const {
    summary,
    isSummaryLoading,
    sessions,
    sessionsPagination,
    isSessionsLoading,
    sessionsError,
    requests,
    requestsPagination,
    isRequestsLoading,
    requestsError,
    favoriteMentors,
    isMentorsLoading,
    mentorsError,
    busyRequestId,
    actionError,
    clearActionError,
    toggleRequestStatus,
    deleteRequest,
    refetchAll,
  } = useMyLearnings({
    tab: activeTab,
    category: categoryFilter,
    sessionPage,
    requestPage,
    requestStatus,
  });

  const nowMs = useSessionEndClock(sessions);

  const handleCreated = (listing: SkillListingItem) => {
    setNotice(
      listing.type === "learn"
        ? `Learning request "${listing.topic}" posted to Skill Exchange.`
        : `Teaching offer "${listing.topic}" posted to Skill Exchange.`,
    );
  };

  const handleUpdated = (listing: SkillListingItem) => {
    setNotice(`Learning request "${listing.topic}" updated.`);
  };

  const handleToggleStatus = async (listing: SkillListingItem) => {
    const ok = await toggleRequestStatus(listing);
    if (!ok) return;
    setNotice(
      listing.status === "open"
        ? `Learning request "${listing.topic}" paused.`
        : listing.status === "matched"
          ? `Learning request "${listing.topic}" reactivated on Skill Exchange.`
          : `Learning request "${listing.topic}" reopened.`,
    );
  };

  const handleDeleteRequest = async (requestId: string) => {
    const ok = await deleteRequest(requestId);
    if (!ok) return;
    setNotice("Learning request deleted.");
  };

  const exploredSummaryText =
    summary && summary.exploredCategories.length > 0
      ? summary.exploredCategories.join(", ")
      : "No completed topics yet — explore mentors on Skill Exchange.";

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-500/8 via-purple-500/8 to-emerald-500/5 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              My Learning Journey
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Track your scheduled 1-on-1 classes, review completed session notes, manage active
              learning requests, and revisit your favorite mentors.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalState({ mode: "create" })}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          <span>Post Learning Request</span>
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

      {/* 3-Card Real Stats Row */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <SessionStatCard
          icon={<Clock size={20} />}
          iconWrapClass="bg-sky-50 text-sky-600"
          badgeText={`${summary?.completedSessionsCount ?? 0} completed`}
          badgeClass="bg-sky-50 text-sky-700"
          value={`${summary?.hoursLearned ?? 0}h`}
          label="Hours Learned"
          subtext={`Total verified 1-on-1 study time across ${summary?.completedSessionsCount ?? 0} completed sessions.`}
          isLoading={isSummaryLoading}
        />

        <SessionStatCard
          icon={<Brain size={20} />}
          iconWrapClass="bg-purple-50 text-purple-600"
          badgeText={`${summary?.topicsExploredCount ?? 0} domains`}
          badgeClass="bg-purple-50 text-purple-700"
          value={`${summary?.topicsExploredCount ?? 0}`}
          label="Topics Explored"
          subtext={exploredSummaryText}
          isLoading={isSummaryLoading}
        />

        <SessionStatCard
          icon={<Trophy size={20} />}
          iconWrapClass="bg-emerald-50 text-emerald-600"
          badgeText={summary?.averageAiScore !== null && summary?.averageAiScore !== undefined ? "Evaluated" : "AI Arena Soon"}
          badgeClass="bg-emerald-50 text-emerald-700"
          value={
            summary?.averageAiScore !== null && summary?.averageAiScore !== undefined
              ? `${summary.averageAiScore}%`
              : "—"
          }
          label="Average AI Score"
          subtext={
            summary?.averageAiScore !== null && summary?.averageAiScore !== undefined
              ? "Aggregated performance across post-session AI evaluations."
              : "AI interview evaluations will populate here once AI Arena is connected."
          }
          isLoading={isSummaryLoading}
        />
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[3fr_2fr]">
        {/* Left Column: Upcoming & Past Sessions */}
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
                <Calendar size={16} />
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
                  setActiveTab("mentor-offers");
                  setSessionPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "mentor-offers"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Handshake size={16} />
                <span>Mentor Offers</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === "mentor-offers"
                      ? "bg-white/20 text-white"
                      : (summary?.pendingMentorOffersCount ?? 0) > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-white text-slate-700"
                  }`}
                >
                  {summary?.pendingMentorOffersCount ?? 0}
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
              <span>
                {activeTab === "upcoming"
                  ? "Loading upcoming classes..."
                  : activeTab === "mentor-offers"
                    ? "Loading mentor teaching offers..."
                    : "Loading past sessions..."}
              </span>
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
                <Calendar size={30} className="text-slate-300" />
              ) : activeTab === "mentor-offers" ? (
                <Handshake size={30} className="text-slate-300" />
              ) : (
                <History size={30} className="text-slate-300" />
              )}
              <h3 className="text-base font-bold text-slate-800">
                {activeTab === "upcoming"
                  ? "No upcoming classes scheduled"
                  : activeTab === "mentor-offers"
                    ? "No incoming teaching offers yet"
                    : "No past learning sessions yet"}
              </h3>
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                {activeTab === "upcoming"
                  ? "Browse teaching offers in Skill Exchange or accept an incoming mentor offer to schedule your next class."
                  : activeTab === "mentor-offers"
                    ? "When mentors offer to teach one of your learning requests from Skill Exchange, you can review and schedule them here."
                    : "Your completed, cancelled, or past sessions will appear here along with notes and mentor reviews."}
              </p>
              <Link
                to={ROUTES.SKILL_EXCHANGE}
                className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <span>Explore Skill Exchange</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  peer={session.mentor}
                  peerRoleLabel="Mentor"
                  viewerRole="student"
                  onViewDetails={() => setSelectedSession(session)}
                  onCardClick={
                    activeTab === "past" && session.status === "cancelled"
                      ? () => setReactivateTarget(session)
                      : undefined
                  }
                  footerExtra={
                    activeTab === "mentor-offers" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRejectTarget({ session, mode: "decline" })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <XCircle size={13} />
                          <span>Decline</span>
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
                    ) : activeTab === "upcoming" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-600">
                          {session.status === "pending"
                            ? "Awaiting mentor confirmation"
                            : `Room: ${session.liveRoomId || "Assigned on start"}`}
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
                          <span>{session.status === "pending" ? "Withdraw" : "Cancel"}</span>
                        </button>
                        {(session.status === "scheduled" || session.status === "live") && (
                          <button
                            type="button"
                            onClick={() => setReportTarget(session)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <ShieldAlert size={13} />
                            <span>Report</span>
                          </button>
                        )}
                      </div>
                    ) : activeTab === "past" && session.status === "completed" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {session.hasReviewed ? (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={13} />
                            <span>Reviewed</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReviewTarget(session)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-amber-600"
                          >
                            <Star size={13} className="fill-white text-white" />
                            <span>Rate &amp; Review</span>
                          </button>
                        )}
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
                          <span>Activate / Options</span>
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
          <OwnListingSideCard
            listingType="learn"
            title="My Active Requests"
            subtitle="Requests you posted as a student"
            icon={<HandHelping size={18} />}
            iconBgClass="bg-indigo-50 text-indigo-600"
            listings={requests}
            pagination={requestsPagination}
            isLoading={isRequestsLoading}
            error={requestsError}
            busyId={busyRequestId}
            statusFilter={requestStatus}
            onStatusFilterChange={(status) => {
              setRequestStatus(status);
              setRequestPage(1);
            }}
            onPageChange={(nextPage) => setRequestPage(nextPage)}
            onRetry={refetchAll}
            onNewClick={() => setModalState({ mode: "create" })}
            onEditClick={(listing) => setModalState({ mode: "edit", listing })}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteRequest}
          />

          <FavoriteMentorsCard
            mentors={favoriteMentors}
            isLoading={isMentorsLoading}
            error={mentorsError}
            onRetry={refetchAll}
          />

          <DashboardCard
            icon={<Sparkles size={18} />}
            iconBgClass="bg-amber-50 text-amber-600"
            title="Recent Learning Gaps"
            subtitle="AI interview scorecard insights"
          >
            <div className="p-5">
              <ComingSoonCard
                title="AI Interview Arena coming soon"
                description="Post-session AI interview scorecards and suggested review topics will appear here once the AI evaluation service is connected."
              />
            </div>
          </DashboardCard>
        </div>
      </div>

      {modalState && (
        <PostListingModal
          initialType="learn"
          editingListing={modalState.mode === "edit" ? modalState.listing : null}
          onClose={() => setModalState(null)}
          onCreated={handleCreated}
          onUpdated={handleUpdated}
        />
      )}

      {selectedSession && (
        <SessionNotesModal
          session={selectedSession}
          peer={selectedSession.mentor}
          peerRoleLabel="Mentor"
          viewerRole="student"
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
          peer={acceptTarget.mentor}
          peerRoleLabel="Mentor"
          onClose={() => setAcceptTarget(null)}
          onAccepted={(details) => {
            setActiveTab("upcoming");
            setSessionPage(1);
            setNotice(
              `Session "${details.topic}" scheduled for ${details.scheduledDate} at ${details.startTime}.`,
            );
          }}
        />
      )}

      {rejectTarget && (
        <RejectSessionModal
          session={rejectTarget.session}
          peer={rejectTarget.session.mentor}
          mode={rejectTarget.mode}
          onClose={() => setRejectTarget(null)}
          onCompleted={(details) => {
            setNotice(
              rejectTarget.mode === "decline"
                ? `Declined teaching offer for "${details.topic}".`
                : `Session "${details.topic}" cancelled.`,
            );
          }}
        />
      )}

      {reactivateTarget && (
        <ReactivateCancelledSessionModal
          session={reactivateTarget}
          peer={reactivateTarget.mentor}
          peerRoleLabel="Mentor"
          viewerRole="student"
          onClose={() => setReactivateTarget(null)}
          onReactivated={(result) => {
            refetchAll();
            if (result.mode === "reopen_listing") {
              setNotice(
                `Request "${result.session.topic}" activated in My Active Requests & Skill Exchange and cleared from Past Sessions.`,
              );
            } else {
              setActiveTab("upcoming");
              setSessionPage(1);
              setNotice(
                `Session "${result.session.topic}" moved to Upcoming Classes for ${result.session.scheduledDate} at ${result.session.startTime}.`,
              );
            }
          }}
        />
      )}

      {completeTarget && (
        <CompleteSessionModal
          session={completeTarget}
          peer={completeTarget.mentor}
          peerRoleLabel="Mentor"
          onClose={() => setCompleteTarget(null)}
          onCompleted={(details) => {
            const completedSession = completeTarget;
            refetchAll();
            setActiveTab("past");
            setSessionPage(1);
            setNotice(
              `Session "${details.topic}" completed! Leave a quick review for ${completedSession.mentor.fullName}.`,
            );
            setReviewTarget({
              ...completedSession,
              status: "completed",
              sessionNotes: details.sessionNotes,
              hasReviewed: false,
            });
          }}
        />
      )}

      {reviewTarget && (
        <SubmitReviewModal
          session={reviewTarget}
          peer={reviewTarget.mentor}
          viewerRole="student"
          onClose={() => setReviewTarget(null)}
          onSubmitted={(review) => {
            refetchAll();
            setNotice(
              `Thank you! Submitted your ${review.rating}-star review for "${review.topic}".`,
            );
          }}
        />
      )}

      {reportTarget && (
        <ReportAbuseModal
          session={reportTarget}
          peer={reportTarget.mentor}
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
