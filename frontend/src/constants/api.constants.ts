export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    REQUEST_OTP: "/auth/request-otp",
    VERIFY_OTP: "/auth/verify-otp",
    RESEND_OTP: "/auth/resend-otp",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    EVENTS: "/auth/events",
    FORGOT_PASSWORD: "/auth/forgot-password",
    VERIFY_RESET_OTP: "/auth/verify-reset-otp",
    RESET_PASSWORD: "/auth/reset-password",
  },
  USERS: {
    HOME: "/users/home",
    PROFILE : "/users/profile",
    PASSWORD: "/users/password",
    AVATAR: "/users/profile/avatar",
    CREDENTIALS: "/users/profile/credentials",
    CREDENTIAL_BY_ID: (id: string) => `/users/profile/credentials/${id}`,
  },
  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    USERS: "/admin/users",
    USER_BY_ID: (id: string) => `/admin/users/${id}`,
    USER_MODERATION: (id: string) => `/admin/users/${id}/moderation`,
    USER_CREDENTIAL_REVIEW: (userId: string, credentialId: string) =>
      `/admin/users/${userId}/credentials/${credentialId}`,
    SESSION_CATEGORIES: "/admin/sessions/categories",
    SESSION_CATEGORY_BY_ID: (id: string) => `/admin/sessions/categories/${id}`,
  },
  SESSIONS: {
    CATEGORIES: "/sessions/categories",
    LISTINGS: "/sessions/listings",
    LISTING_BY_ID: (id: string) => `/sessions/listings/${id}`,
    CREATE_LEARNING_REQUEST: "/sessions/listings/learning-requests",
    CREATE_TEACHING_REQUEST: "/sessions/listings/teaching-requests",
    MY_LEARNINGS: {
      SUMMARY: "/sessions/my-learnings/summary",
      UPCOMING: "/sessions/my-learnings/upcoming",
      PAST: "/sessions/my-learnings/past",
      REQUESTS: "/sessions/my-learnings/requests",
      REQUEST_BY_ID: (id: string) => `/sessions/my-learnings/requests/${id}`,
      FAVORITE_MENTORS: "/sessions/my-learnings/favorite-mentors",
    },
    MY_TEACHINGS: {
      SUMMARY: "/sessions/my-teachings/summary",
      UPCOMING: "/sessions/my-teachings/upcoming",
      STUDENT_REQUESTS: "/sessions/my-teachings/student-requests",
      PAST: "/sessions/my-teachings/past",
      OFFERS: "/sessions/my-teachings/offers",
      OFFER_BY_ID: (id: string) => `/sessions/my-teachings/offers/${id}`,
      APPRECIATIONS: "/sessions/my-teachings/appreciations",
    },
  },
};
