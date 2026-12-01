import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";

interface AuthLayoutProps {
  activePage: "signup" | "login" | "verify-otp" | "forgot-password";
  children: ReactNode;
}

export const AuthLayout = ({ activePage, children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 via-sky-50 to-sky-100 p-0 sm:p-4 lg:p-6 flex items-center justify-center">
      <div className="w-full max-w-6xl min-h-screen sm:min-h-[680px] bg-white sm:rounded-3xl shadow-2xl shadow-sky-950/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Section: Brand, Headline & Isometric Illustration */}
        <div className="lg:col-span-6 bg-white px-8 py-8 sm:px-12 sm:py-10 flex flex-col justify-between">
          {/* Brand Logo */}
          <Link to={ROUTES.ROOT} className="inline-flex items-center gap-2.5 w-fit">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-sky-600 to-sky-400 flex items-center justify-center shadow-md shadow-sky-500/25">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-white"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 12h-4l-3 7L9 5l-3 7H2" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Peer<span className="text-sky-500">Pulse</span>
            </span>
          </Link>

          {/* Headline & Isometric Learning Illustration */}
          <div className="my-auto py-8 text-center flex flex-col items-center">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Share your Skills
            </h1>
            <p className="mt-2.5 max-w-sm text-sm sm:text-base text-slate-500">
              Learn, mentor, and grow together in live peer circles in a focused environment.
            </p>

            {/* Isometric Collaborative Learning SVG */}
            <div className="mt-8 w-full max-w-md">
              <svg
                viewBox="0 0 460 340"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto drop-shadow-sm"
                aria-hidden="true"
              >
                {/* Soft Isometric Floor Shadow */}
                <ellipse cx="230" cy="295" rx="175" ry="26" fill="#E0F2FE" />

                {/* Isometric Stacked Books (Right) */}
                <g>
                  {/* Bottom Blue Book */}
                  <polygon points="275,205 355,168 415,196 335,233" fill="#38BDF8" />
                  <polygon points="275,205 335,233 335,247 275,219" fill="#0284C7" />
                  <polygon points="335,233 415,196 415,210 335,247" fill="#E2E8F0" />
                  {/* Top Coral Book */}
                  <polygon points="282,188 358,153 412,178 336,213" fill="#FB7185" />
                  <polygon points="282,188 336,213 336,225 282,200" fill="#E11D48" />
                  <polygon points="336,213 412,178 412,190 336,225" fill="#F8FAFC" />
                </g>

                {/* Isometric Digital Workbook / Tablet (Bottom Center) */}
                <g>
                  <polygon points="150,248 242,205 322,242 230,285" fill="#7DD3FC" />
                  <polygon points="150,248 230,285 230,295 150,258" fill="#0284C7" />
                  <polygon points="230,285 322,242 322,252 230,295" fill="#0369A1" />
                  {/* Open Page */}
                  <polygon points="164,246 240,211 308,242 232,277" fill="#FFFFFF" />
                  <line x1="202" y1="229" x2="270" y2="260" stroke="#CBD5E1" strokeWidth="2" />
                  <line x1="188" y1="242" x2="222" y2="258" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                  <line x1="198" y1="250" x2="226" y2="263" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="246" y1="226" x2="282" y2="242" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
                  <line x1="238" y1="234" x2="272" y2="249" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                </g>

                {/* Main Isometric Mentor Screen (Center-Left) */}
                <g>
                  {/* Monitor Stand */}
                  <polygon points="168,202 194,190 212,198 186,210" fill="#94A3B8" />
                  <polygon points="182,178 196,172 196,196 182,202" fill="#64748B" />
                  {/* Monitor Frame */}
                  <polygon points="118,92 248,32 248,148 118,208" fill="#0F172A" />
                  <polygon points="124,97 242,42 242,143 124,198" fill="#FFFFFF" />
                  {/* Mentor Avatar Card Inside Screen */}
                  <polygon points="134,104 186,80 186,154 134,178" fill="#E0F2FE" />
                  <circle cx="160" cy="116" r="14" fill="#0284C7" />
                  <path d="M142 152C142 139 178 139 178 152" fill="#0F172A" />
                  {/* Screen UI Bars */}
                  <line x1="196" y1="84" x2="232" y2="67" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="196" y1="98" x2="226" y2="84" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="196" y1="110" x2="230" y2="94" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  {/* Award Ribbon Accent */}
                  <circle cx="212" cy="132" r="9" fill="#FB7185" />
                  <polygon points="208,139 205,152 212,147 219,152 216,139" fill="#F43F5E" />
                </g>

                {/* Floating Chat Bubble Card (Top Left) */}
                <g>
                  <polygon points="74,78 144,46 144,82 74,114" fill="#BAE6FD" opacity="0.9" />
                  <line x1="86" y1="86" x2="130" y2="66" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                  <line x1="86" y1="96" x2="118" y2="81" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Isometric Stylus / Pen (Bottom Left) */}
                <g>
                  <polygon points="104,176 116,171 134,242 122,247" fill="#0284C7" />
                  <polygon points="122,247 134,242 131,256" fill="#0F172A" />
                </g>

                {/* Stylized Peer Learners */}
                {/* Peer 1 (Left standing by tablet) */}
                <g>
                  <circle cx="96" cy="212" r="7" fill="#0F172A" />
                  <path d="M89 221L103 221L101 245L91 245Z" fill="#0EA5E9" />
                  <line x1="93" y1="245" x2="91" y2="266" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                  <line x1="99" y1="245" x2="101" y2="266" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Peer 2 (Sitting on stacked books) */}
                <g>
                  <circle cx="338" cy="144" r="7" fill="#0F172A" />
                  <path d="M331 153L345 153L348 174L329 174Z" fill="#38BDF8" />
                  <path d="M329 174L314 186L318 198" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
                </g>

                {/* Peer 3 (Right standing) */}
                <g>
                  <circle cx="386" cy="140" r="7" fill="#0F172A" />
                  <path d="M379 149L393 149L391 174L381 174Z" fill="#F43F5E" />
                  <line x1="383" y1="174" x2="381" y2="196" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                  <line x1="389" y1="174" x2="391" y2="196" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Decorative Paperclips (Bottom Right) */}
                <rect
                  x="362"
                  y="246"
                  width="26"
                  height="10"
                  rx="5"
                  transform="rotate(-24 362 246)"
                  stroke="#FB7185"
                  strokeWidth="2.5"
                />
                <rect
                  x="384"
                  y="260"
                  width="26"
                  height="10"
                  rx="5"
                  transform="rotate(-24 384 260)"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          <p className="text-xs text-slate-400 text-center lg:text-left">
            © {new Date().getFullYear()} PeerPulse. Peer-to-peer mentorship & live study circles.
          </p>
        </div>

        {/* Right Section: Soft Sky-Blue Panel & Layered Floating Form Card */}
        <div className="lg:col-span-6 bg-gradient-to-br from-sky-100/90 via-sky-200/65 to-blue-200/75 px-6 py-8 sm:px-10 sm:py-10 flex flex-col justify-between">
          {/* Top-Right Navigation Bar */}
          <nav className="flex items-center justify-end gap-5 text-xs sm:text-sm font-medium text-slate-700">
            <span className="hidden sm:inline text-slate-600">Live Circles</span>
            <span className="hidden sm:inline text-slate-600">Mentorship</span>
            <Link
              to={ROUTES.LOGIN}
              className={
                activePage === "login"
                  ? "rounded-full bg-sky-500 px-5 py-2 text-white font-semibold shadow-sm shadow-sky-500/30 transition"
                  : "hover:text-sky-700 transition"
              }
            >
              Login
            </Link>
            <Link
              to={ROUTES.SIGNUP}
              className={
                activePage === "signup"
                  ? "rounded-full bg-sky-500 px-5 py-2 text-white font-semibold shadow-sm shadow-sky-500/30 transition"
                  : "hover:text-sky-700 transition"
              }
            >
              Sign Up
            </Link>
          </nav>

          {/* Stacked Layered White Card */}
          <div className="my-auto py-6 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Decorative Stacked Background Card Layers */}
              <div
                aria-hidden="true"
                className="mx-auto w-[86%] h-4 rounded-t-2xl bg-white/45 -mb-2"
              />
              <div
                aria-hidden="true"
                className="mx-auto w-[93%] h-4 rounded-t-2xl bg-white/70 -mb-2"
              />

              {/* Primary Form Card */}
              <div className="relative rounded-2xl bg-white px-6 py-7 sm:px-8 sm:py-8 shadow-xl shadow-sky-900/10 border border-white/80">
                {children}
              </div>
            </div>
          </div>

          <div className="h-2" />
        </div>
      </div>
    </div>
  );
};