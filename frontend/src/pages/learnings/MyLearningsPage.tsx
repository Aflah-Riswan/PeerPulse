import {
  ArrowRight,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  HandHelping,
  History,
  Plus,
  PlusCircle,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ComingSoonCard } from "../../components/common/ComingSoonCard";
import { DashboardCard } from "../../components/common/DashboardCard";
import { StatPlaceholderCard } from "../../components/common/StatPlaceholderCard";
import { AppLayout } from "../../components/layouts/AppLayout";
import { PostListingModal } from "../../components/skill-exchange/PostListingModal";
import { ROUTES } from "../../constants/routes.constants";
import type { SkillListingItem } from "../../types/skill-listing.types";

type LearningsTab = "upcoming" | "past";

export const MyLearningsPage = () => {
  const [activeTab, setActiveTab] = useState<LearningsTab>("upcoming");
  const [topicFilter, setTopicFilter] = useState("all");
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postedNotice, setPostedNotice] = useState<string | null>(null);

  const handleCreated = (listing: SkillListingItem) => {
    setPostedNotice(
      listing.type === "learn"
        ? `Learning request "${listing.topic}" posted to Skill Exchange.`
        : `Teaching offer "${listing.topic}" posted to Skill Exchange.`,
    );
  };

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
              Manage your scheduled 1-on-1 mentor classes, past sessions, active learning requests,
              and AI interview scorecards.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPostModalOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          <span>Post Learning Request</span>
        </button>
      </section>

      {postedNotice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{postedNotice}</span>
          </div>
          <Link
            to={ROUTES.SKILL_EXCHANGE}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
          >
            <span>View in Skill Exchange</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* 3-Card Stats Row (Blank / Data Will Come Soon) */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <StatPlaceholderCard
          icon={<Clock size={20} />}
          iconWrapClass="bg-sky-50 text-sky-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Hours Learned"
          hint="Data will come soon once 1-on-1 sessions are implemented."
        />
        <StatPlaceholderCard
          icon={<Brain size={20} />}
          iconWrapClass="bg-purple-50 text-purple-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Topics Explored"
          hint="Data will come soon once learning sessions are tracked."
        />
        <StatPlaceholderCard
          icon={<Trophy size={20} />}
          iconWrapClass="bg-emerald-50 text-emerald-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Average AI Score"
          hint="Data will come soon once AI evaluations are connected."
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
                onClick={() => setActiveTab("upcoming")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "upcoming"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Calendar size={16} />
                <span>Upcoming Classes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("past")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "past"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <History size={16} />
                <span>Past Sessions</span>
              </button>
            </div>

            <select
              aria-label="Filter by Topic"
              value={topicFilter}
              onChange={(event) => setTopicFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Topics</option>
              <option value="react">React &amp; Next.js</option>
              <option value="systems">Distributed Systems</option>
              <option value="databases">Database Architecture</option>
            </select>
          </div>

          {activeTab === "upcoming" ? (
            <ComingSoonCard
              title="Data will come soon"
              description="Your upcoming booked mentor classes will appear here once session booking is implemented."
            />
          ) : (
            <ComingSoonCard
              title="Data will come soon"
              description="Your completed learning sessions, notes, and reviews will appear here once session history is implemented."
            />
          )}
        </section>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <DashboardCard
            icon={<HandHelping size={18} />}
            iconBgClass="bg-indigo-50 text-indigo-600"
            title="My Active Requests"
            subtitle="Requests you posted as a student"
            headerAction={
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Plus size={14} />
                <span>New</span>
              </button>
            }
          >
            <div className="p-5">
              <ComingSoonCard
                title="Data will come soon"
                description="Your own active learning requests list (with edit and delete actions) will appear here in the next step."
                action={
                  <Link
                    to={ROUTES.SKILL_EXCHANGE}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
                  >
                    <span>View Skill Exchange feed</span>
                    <ArrowRight size={13} />
                  </Link>
                }
              />
            </div>
          </DashboardCard>

          <DashboardCard
            icon={<Star size={18} />}
            iconBgClass="bg-rose-50 text-rose-600"
            title="My Favorite Mentors"
            subtitle="Mentors you rated 4.5+ in sessions"
          >
            <div className="p-5">
              <ComingSoonCard
                title="Data will come soon"
                description="Favorite mentors from your completed sessions will appear here."
              />
            </div>
          </DashboardCard>

          <DashboardCard
            icon={<Sparkles size={18} />}
            iconBgClass="bg-amber-50 text-amber-600"
            title="Recent Learning Gaps"
            subtitle="AI interview scorecard insights"
          >
            <div className="p-5">
              <ComingSoonCard
                title="Data will come soon"
                description="Post-session AI interview scorecards and suggested review topics will appear here."
              />
            </div>
          </DashboardCard>
        </div>
      </div>

      {isPostModalOpen && (
        <PostListingModal
          initialType="learn"
          onClose={() => setIsPostModalOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </AppLayout>
  );
};
