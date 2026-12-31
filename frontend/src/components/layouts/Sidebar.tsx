import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Globe,
  GraduationCap,
  Handshake,
  Home,
  LogOut,
  MessageCircle,
  PlusCircle,
  Presentation,
  Video,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { logoutUser } from "../../store/auth.slice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { getInitials } from "../../utils/format.utils";

interface SidebarProps {
  onOpenPostModal: () => void;
}

const MENU_ITEMS = [
  { label: "Home", href: ROUTES.HOME, icon: <Home size={19} />, implemented: true },
  {
    label: "Skill Exchange",
    href: ROUTES.SKILL_EXCHANGE,
    icon: <Handshake size={19} />,
    implemented: true,
  },
  {
    label: "My Learnings",
    href: ROUTES.MY_LEARNINGS,
    icon: <BookOpen size={19} />,
    badge: "Student",
    implemented: true,
  },
  {
    label: "My Teachings",
    href: ROUTES.MY_TEACHINGS,
    icon: <Presentation size={19} />,
    badge: "Hub",
    implemented: true,
  },
  {
    label: "Live Room",
    href: "/live-room",
    icon: <Video size={19} />,
    badge: "Soon",
    badgeType: "live",
    implemented: false,
  },
  { label: "Circles", href: "/circles", icon: <Globe size={19} />, implemented: false },
  { label: "AI Arena", href: "/ai-arena", icon: <Bot size={19} />, implemented: false },
  {
    label: "Buddies",
    href: "/peer-network",
    icon: <MessageCircle size={19} />,
    badge: "Soon",
    implemented: false,
  },
  {
    label: "My Wallet",
    href: "/wallet",
    icon: <Wallet size={19} />,
    badge: "Soon",
    badgeType: "wallet",
    implemented: false,
  },
];

export const Sidebar = ({ onOpenPostModal }: SidebarProps) => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const avatarUrl = user?.avatarUrl?.trim() ?? "";
  const showAvatar = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  return (
    <aside className="fixed top-0 left-0 z-50 hidden h-screen w-[275px] flex-col border-r border-slate-200 bg-white md:flex">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 pt-5.5 pb-4.5">
        <div className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/35">
          <GraduationCap size={20} strokeWidth={2.3} />
        </div>
        <div className="flex flex-col">
          <span className="bg-gradient-to-r from-slate-900 to-indigo-600 bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
            PeerPulse
          </span>
          <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
            P2P Knowledge Grid
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3.5 py-5">
        <div>
          <span className="mb-2 block px-3 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
            Main Menu
          </span>

          <ul className="flex flex-col gap-1.5">
            {MENU_ITEMS.map((item) => {
              const isActive = item.implemented && pathname === item.href;
              const badgeStyle =
                item.badgeType === "live"
                  ? "bg-rose-50 text-rose-600"
                  : item.badgeType === "wallet"
                    ? "bg-amber-500/15 text-amber-600"
                    : "bg-indigo-50 text-indigo-600";

              const itemClassName = `relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition ${
                isActive
                  ? "border border-indigo-200 bg-indigo-50 font-bold text-indigo-600"
                  : item.implemented
                    ? "font-medium text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-900"
                    : "cursor-not-allowed font-medium text-slate-400 opacity-75"
              }`;

              const content = (
                <>
                  {isActive && (
                    <span className="absolute top-1/2 -left-3.5 h-5 w-1 -translate-y-1/2 rounded-r bg-indigo-600" />
                  )}
                  <span className="flex w-6 shrink-0 items-center justify-center">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              );

              return (
                <li key={item.label}>
                  {item.implemented ? (
                    <Link to={item.href} className={itemClassName}>
                      {content}
                    </Link>
                  ) : (
                    <span className={itemClassName} title="Coming soon">
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sidebar CTA Button */}
        <div className="px-1.5">
          <button
            type="button"
            onClick={onOpenPostModal}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/30 transition hover:-translate-y-0.5 hover:from-indigo-600 hover:to-indigo-700"
          >
            <PlusCircle size={18} />
            <span>+ New Request / Offer</span>
          </button>
        </div>
      </div>

      {/* Bottom User Mini-Profile */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4.5 py-4">
        <div className="relative shrink-0">
          {showAvatar ? (
            <img
              src={avatarUrl}
              alt={user?.fullName ?? "User"}
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="h-10 w-10 rounded-full border-2 border-indigo-200 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700">
              {getInitials(user?.fullName ?? "")}
            </div>
          )}
          <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-bold text-slate-900">{user?.fullName}</span>
          <Link
            to={ROUTES.USER_PROFILE}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 hover:underline"
          >
            <span>View Profile</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <button
          type="button"
          title="Sign Out"
          onClick={() => dispatch(logoutUser())}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
        >
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
};
