import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  HandHelping,
  Handshake,
  Layers,
  Loader2,
  PlusCircle,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PaginationControls } from "../../components/common/PaginationControls";
import { AppLayout } from "../../components/layouts/AppLayout";
import { SessionProposalModal } from "../../components/sessions/SessionProposalModal";
import { PostListingModal } from "../../components/skill-exchange/PostListingModal";
import { SkillListingCard } from "../../components/skill-exchange/SkillListingCard";
import { SkillListingDetailModal } from "../../components/skill-exchange/SkillListingDetailModal";
import { ROUTES } from "../../constants/routes.constants";
import {
  LISTING_SORT_OPTIONS,
  PRICING_FILTER_OPTIONS,
  SKILL_LEVEL_OPTIONS,
} from "../../constants/skill-exchange.constants";
import { useDebounce } from "../../hooks/useDebounce";
import { useSkillCategories } from "../../hooks/useSkillCategories";
import { useSkillListings } from "../../hooks/useSkillListings";
import { useAppSelector } from "../../store/hooks";
import type {
  ListingSortOption,
  PricingType,
  SkillLevel,
  SkillListingItem,
  SkillListingType,
} from "../../types/skill-listing.types";

type ExchangeTab = SkillListingType | "all";

export const SkillExchangePage = () => {
  const [activeTab, setActiveTab] = useState<ExchangeTab>("learn");
  const [showFilters, setShowFilters] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState<"all" | SkillLevel>("all");
  const [pricingType, setPricingType] = useState<"all" | PricingType>("all");
  const [sortBy, setSortBy] = useState<ListingSortOption>("recent");
  const [page, setPage] = useState(1);

  const currentUser = useAppSelector((state) => state.auth.user);

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [proposalListing, setProposalListing] = useState<SkillListingItem | null>(null);
  const [successNotice, setSuccessNotice] = useState<{
    message: string;
    linkTo?: string;
    linkLabel?: string;
  } | null>(null);

  const debouncedSearch = useDebounce(searchInput, 350);
  const { categories: activeCategories } = useSkillCategories();

  const { listings, pagination, counts, isLoading, error, refetch } = useSkillListings({
    type: activeTab === "all" ? undefined : activeTab,
    category,
    level,
    pricingType,
    search: debouncedSearch,
    page,
    limit: 12,
    sortBy,
  });

  const handleTabChange = (nextTab: ExchangeTab) => {
    setActiveTab(nextTab);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setCategory("all");
    setLevel("all");
    setPricingType("all");
    setSortBy("recent");
    setPage(1);
  };

  const handleListingCreated = (created: SkillListingItem) => {
    setSuccessNotice({
      message:
        created.type === "learn"
          ? `Learning request "${created.topic}" posted to Skill Exchange.`
          : `Teaching offer "${created.topic}" posted to Skill Exchange.`,
    });
    setActiveTab(created.type);
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    category !== "all" ||
    level !== "all" ||
    pricingType !== "all" ||
    sortBy !== "recent";

  return (
    <AppLayout>
      {/* Hero Banner */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-500/8 via-purple-500/8 to-emerald-500/5 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
            <Handshake size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Skill Exchange Marketplace
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Browse peer learning requests and teaching offers, or post your own 1-on-1 session
              request.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPostModalOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          <span>Post Request / Offer</span>
        </button>
      </section>

      {successNotice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{successNotice.message}</span>
          </div>
          <div className="flex items-center gap-3">
            {successNotice.linkTo && successNotice.linkLabel && (
              <Link
                to={successNotice.linkTo}
                className="text-xs font-bold text-indigo-700 hover:underline"
              >
                {successNotice.linkLabel}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setSuccessNotice(null)}
              className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Control Bar: Tabs + Filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("learn")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === "learn"
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <HandHelping size={17} />
              <span>I Want to Learn</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                  activeTab === "learn" ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {counts.learnCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("teach")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === "teach"
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <GraduationCap size={17} />
              <span>I Can Teach</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                  activeTab === "teach" ? "bg-white/20 text-white" : "bg-purple-100 text-purple-700"
                }`}
              >
                {counts.teachCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("all")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === "all"
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Layers size={16} />
              <span>All</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                  activeTab === "all" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                {counts.learnCount + counts.teachCount}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <SlidersHorizontal size={16} />
              <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        {showFilters && (
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-1">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  setPage(1);
                }}
                placeholder="Search skills, topics, categories..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-9.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    setPage(1);
                  }}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by Category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
            >
              <option value="all">All Categories</option>
              {activeCategories.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Level"
              value={level}
              onChange={(event) => {
                setLevel(event.target.value as "all" | SkillLevel);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
            >
              <option value="all">All Levels</option>
              {SKILL_LEVEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Pricing"
              value={pricingType}
              onChange={(event) => {
                setPricingType(event.target.value as "all" | PricingType);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
            >
              {PRICING_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort Listings"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as ListingSortOption);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
            >
              {LISTING_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* Listings Grid */}
      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
            <Loader2 size={20} className="animate-spin text-indigo-500" />
            <span>Loading skill exchange listings...</span>
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-rose-700">
            <AlertCircle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Handshake size={32} className="text-slate-300" />
          <h3 className="text-base font-bold text-slate-800">No skill listings found</h3>
          <p className="max-w-md text-sm text-slate-500">
            Try changing your filters or post a new request or teaching offer to start exchanging
            skills.
          </p>
          <button
            type="button"
            onClick={() => setIsPostModalOpen(true)}
            className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
          >
            <PlusCircle size={15} />
            <span>Post New Listing</span>
          </button>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {listings.map((item) => (
              <SkillListingCard
                key={item.id}
                listing={item}
                isOwner={Boolean(currentUser?.id && item.userId === currentUser.id)}
                onViewDetails={(id) => setSelectedListingId(id)}
                onActionClick={(listing) => setProposalListing(listing)}
              />
            ))}
          </section>

          <PaginationControls
            pagination={pagination}
            itemLabel="listings"
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </>
      )}

      {isPostModalOpen && (
        <PostListingModal
          initialType={activeTab === "teach" ? "teach" : "learn"}
          onClose={() => setIsPostModalOpen(false)}
          onCreated={handleListingCreated}
        />
      )}

      {selectedListingId && (
        <SkillListingDetailModal
          listingId={selectedListingId}
          currentUserId={currentUser?.id}
          onClose={() => setSelectedListingId(null)}
          onActionClick={(listing) => setProposalListing(listing)}
        />
      )}

      {proposalListing && (
        <SessionProposalModal
          listing={proposalListing}
          onClose={() => setProposalListing(null)}
          onSubmitted={(details) => {
            const isOffer = details.initiatedBy === "mentor";
            setSuccessNotice({
              message: isOffer
                ? `Teaching offer sent for "${details.topic}" (${details.scheduledDate} at ${details.startTime}).`
                : `Session booking request sent for "${details.topic}" (${details.scheduledDate} at ${details.startTime}).`,
              linkTo: isOffer ? ROUTES.MY_TEACHINGS : ROUTES.MY_LEARNINGS,
              linkLabel: isOffer ? "View in My Teachings" : "View in My Learnings",
            });
          }}
        />
      )}
    </AppLayout>
  );
};
