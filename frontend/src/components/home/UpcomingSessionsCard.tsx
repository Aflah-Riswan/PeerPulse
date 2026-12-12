import {
  Calendar,
  Clock,
  Crown,
  GraduationCap,
  Lock,
  Radio,
  Video,
} from "lucide-react";
import { DashboardCard } from "../common/DashboardCard";

const SAMPLE_SESSIONS = [
  {
    id: 1,
    name: "Rahul Sharma",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    role: "Senior Mentor",
    isMentor: true,
    topic: "React Hooks: Deep Dive into Custom Hooks & State",
    time: "Today • 8:00 PM – 9:00 PM",
    startsSoon: true,
    badge: "Starts in 4 mins",
  },
  {
    id: 2,
    name: "Asin Khan",
    avatar:
      "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    role: "Peer Student",
    isMentor: false,
    topic: "Mastering Node.js Streams & Concurrency",
    time: "Tomorrow • 2:00 PM – 3:00 PM",
    startsSoon: false,
    tag: "Node.js",
  },
];

export const UpcomingSessionsCard = () => {
  return (
    <DashboardCard
      icon={<Radio size={18} />}
      iconBgClass="bg-rose-50 text-rose-500"
      title="Upcoming Sessions"
      subtitle="1-on-1 collaborative sessions"
      headerAction={
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">
          2 Booked
        </span>
      }
    >
      <div className="flex flex-col gap-3.5 px-5 py-4">
        {SAMPLE_SESSIONS.map((session) => (
          <div
            key={session.id}
            className="flex flex-col gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <img
                  src={session.avatar}
                  alt={session.name}
                  className="h-10.5 w-10.5 rounded-full border-2 border-slate-200 object-cover"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-900">
                    {session.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      session.isMentor ? "text-indigo-600" : "text-emerald-600"
                    }`}
                  >
                    {session.isMentor ? <Crown size={12} /> : <GraduationCap size={12} />}
                    {session.role}
                  </span>
                </div>
              </div>

              {session.badge && (
                <span className="animate-pulse rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600">
                  ● {session.badge}
                </span>
              )}

              {session.tag && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {session.tag}
                </span>
              )}
            </div>

            <div>
              <div className="text-[0.95rem] font-bold text-slate-900">
                {session.topic}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                {session.startsSoon ? <Clock size={14} /> : <Calendar size={14} />}
                <span>{session.time}</span>
              </div>
            </div>

            <button
              type="button"
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
                session.startsSoon
                  ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-500/35 hover:-translate-y-0.5"
                  : "border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {session.startsSoon ? <Video size={17} /> : <Lock size={16} />}
              <span>
                {session.startsSoon ? "Enter Live Room" : "Enter Live Room (Locked)"}
              </span>
            </button>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
};