import { ArrowRight, MessageSquareMore, Users } from "lucide-react";
import { DashboardCard } from "../common/DashboardCard";

const SAMPLE_BUDDIES = [
  {
    id: 1,
    name: "Sarah Chen",
    status: "Practicing System Design",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    name: "David Miller",
    status: "Reviewing Next.js 15 App Router",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    name: "Maya Patel",
    status: "In Live Room #104",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    name: "Kevin Vance",
    status: "Seeking React Mentor",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    name: "Elena Rostova",
    status: "Ready for AI Arena Mock",
    avatar:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
  },
];

export const OnlineBuddiesCard = () => {
  return (
    <DashboardCard
      icon={<Users size={18} />}
      iconBgClass="bg-emerald-50 text-emerald-600"
      title="Online Buddies"
      subtitle="Active peers in your study network"
      headerAction={
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          5 Active
        </span>
      }
    >
      <div className="flex flex-col gap-2 px-5 py-3">
        {SAMPLE_BUDDIES.map((buddy) => (
          <div
            key={buddy.id}
            className="flex items-center justify-between rounded-xl px-2.5 py-2 transition hover:bg-slate-100"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={buddy.avatar}
                  alt={buddy.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 shadow-[0_0_6px_#10b981]" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-900">
                  {buddy.name}
                </span>
                <span className="text-[11px] text-slate-400">
                  {buddy.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-indigo-50 text-indigo-600 transition hover:scale-105 hover:bg-indigo-600 hover:text-white"
            >
              <MessageSquareMore size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 px-5 py-3.5 text-center">
        <a
          href="/peer-network"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
        >
          <span>View All in Buddies (12 Active)</span>
          <ArrowRight size={15} />
        </a>
      </div>
    </DashboardCard>
  );
};