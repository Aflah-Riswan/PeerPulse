import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  Heart,
  History,
  Hourglass,
  Lock,
  Plus,
  PlusCircle,
  Presentation,
  Star,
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

type TeachingsTab = "upcoming" | "requests" | "past";

export const MyTeachingsPage = () => {
  const [activeTab, setActiveTab] = useState<TeachingsTab>("upcoming");
  const [topicFilter, setTopicFilter] = useState("all");
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postedNotice, setPostedNotice] = useState<string | null>(null);

  const handleCreated = (listing: SkillListingItem) => {
    setPostedNotice(
      listing.type === "teach"
        ? `Teaching offer "${listing.topic}" posted to Skill Exchange.`
        : `Learning request "${listing.topic}" posted to Skill Exchange.`,
    );
  };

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
              Manage your 1-on-1 teaching schedule, student booking requests, teaching offers, and
              student feedback.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPostModalOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          <span>Create Teaching Offer</span>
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

      {/* 4-Card Stats Row (Blank / Data Will Come Soon) */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatPlaceholderCard
          icon={<GraduationCap size={20} />}
          iconWrapClass="bg-indigo-50 text-indigo-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Free Sessions Taught"
          hint="Data will come soon once teaching sessions are completed."
        />
        <StatPlaceholderCard
          icon={<Star size={20} />}
          iconWrapClass="bg-amber-50 text-amber-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Average Student Rating"
          hint="Data will come soon once session reviews are implemented."
        />
        <StatPlaceholderCard
          icon={<Lock size={20} />}
          iconWrapClass="bg-slate-100 text-slate-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Teaching Wallet Earnings"
          hint="Data will come soon once wallet & escrow are connected."
        />
        <StatPlaceholderCard
          icon={<Hourglass size={20} />}
          iconWrapClass="bg-emerald-50 text-emerald-600"
          badgeText="Coming Soon"
          badgeClass="bg-slate-100 text-slate-600"
          label="Student Booking Requests"
          hint="Data will come soon once session booking is implemented."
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
                onClick={() => setActiveTab("upcoming")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "upcoming"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <CalendarCheck size={16} />
                <span>Upcoming Classes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("requests")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activeTab === "requests"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <BellRing size={16} />
                <span>Requests from Students</span>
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
              <option value="react">React &amp; Frontend</option>
              <option value="systems">Distributed Systems</option>
              <option value="databases">Databases</option>
            </select>
          </div>

          {activeTab === "upcoming" ? (
            <ComingSoonCard
              title="Data will come soon"
              description="Your upcoming 1-on-1 teaching classes will appear here once session scheduling is implemented."
            />
          ) : activeTab === "requests" ? (
            <ComingSoonCard
              title="Data will come soon"
              description="Incoming booking requests from students will appear here once session booking is implemented."
            />
          ) : (
            <ComingSoonCard
              title="Data will come soon"
              description="Completed teaching sessions and student feedback will appear here once session history is implemented."
            />
          )}
        </section>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <DashboardCard
            icon={<Presentation size={18} />}
            iconBgClass="bg-purple-50 text-purple-600"
            title="My Teaching Offers"
            subtitle="Teaching posts you published"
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
                description="Your own teaching offers (with edit, pause, and delete actions) will appear here in the next step."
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
            icon={<Heart size={18} />}
            iconBgClass="bg-rose-50 text-rose-600"
            title="Recent Appreciations"
            subtitle="Private student review feed"
          >
            <div className="p-5">
              <ComingSoonCard
                title="Data will come soon"
                description="Reviews and compliments from your taught sessions will appear here once reviews are implemented."
              />
            </div>
          </DashboardCard>
        </div>
      </div>

      {isPostModalOpen && (
        <PostListingModal
          initialType="teach"
          onClose={() => setIsPostModalOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </AppLayout>
  );
};
