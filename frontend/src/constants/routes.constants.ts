
export const ROUTES = {
  ROOT: "/",
  SIGNUP: "/signup",
  LOGIN: "/login",
  HOME: "/home",
  SKILL_EXCHANGE: "/skill-exchange",
  MY_LEARNINGS: "/my-learnings",
  MY_TEACHINGS: "/my-teachings",
  LIVE_ROOM: "/live-room/:sessionId",
  LIVE_SESSION: "/live-session/:sessionId",
  USER_PROFILE: "/profile",
  FORGOT_PASSWORD: "/forgot-password",
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_USER: "/admin/users",
  ADMIN_USER_DETAILS: "/admin/users/:id",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_PROFILE: "/admin/profile",
} as const;