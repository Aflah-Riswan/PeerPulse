import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  AcceptSessionPayload,
  AssignAiInterviewPayload,
  BookSessionPayload,
  CompleteSessionPayload,
  LiveRoomDetails,
  OfferTeachPayload,
  ReactivateSessionPayload,
  ReactivateSessionResult,
  ReportSessionAbusePayload,
  SessionDisputeDetails,
  SessionProposalDetails,
  SubmitSessionReviewPayload,
  SubmittedReviewDetails,
  UpdateSessionNotesPayload,
} from "../types/my-learnings.types";
import type { ApiResponse } from "../types/user.types";
import { apiClient } from "./axios.instance";

export const sessionBookingService = {
  async bookSession(
    listingId: string,
    payload: BookSessionPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.post<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.BOOK_LISTING(listingId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to book session");
    }
    return data.data;
  },

  async offerToTeach(
    listingId: string,
    payload: OfferTeachPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.post<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.OFFER_TEACH_LISTING(listingId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to send teaching offer");
    }
    return data.data;
  },

  async acceptSession(
    sessionId: string,
    payload: AcceptSessionPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.patch<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.ACCEPT_SESSION(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to accept and schedule session");
    }
    return data.data;
  },

  async rejectSession(sessionId: string, reason: string): Promise<SessionProposalDetails> {
    const { data } = await apiClient.patch<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.REJECT_SESSION(sessionId),
      { reason },
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to reject session proposal");
    }
    return data.data;
  },

  async cancelSession(sessionId: string, reason?: string): Promise<SessionProposalDetails> {
    const { data } = await apiClient.patch<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.CANCEL_SESSION(sessionId),
      reason ? { reason } : {},
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to cancel session");
    }
    return data.data;
  },

  async reactivateSession(
    sessionId: string,
    payload: ReactivateSessionPayload,
  ): Promise<ReactivateSessionResult> {
    const { data } = await apiClient.post<ApiResponse<ReactivateSessionResult>>(
      API_ENDPOINTS.SESSIONS.REACTIVATE_SESSION(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to reactivate cancelled session");
    }
    return data.data;
  },

  async completeSession(
    sessionId: string,
    payload?: CompleteSessionPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.patch<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.COMPLETE_SESSION(sessionId),
      payload ?? {},
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to mark session as completed");
    }
    return data.data;
  },

  async updateSessionNotes(
    sessionId: string,
    payload: UpdateSessionNotesPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.patch<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.UPDATE_SESSION_NOTES(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to save session notes");
    }
    return data.data;
  },

  async submitReview(
    sessionId: string,
    payload: SubmitSessionReviewPayload,
  ): Promise<SubmittedReviewDetails> {
    const { data } = await apiClient.post<ApiResponse<SubmittedReviewDetails>>(
      API_ENDPOINTS.SESSIONS.SUBMIT_SESSION_REVIEW(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to submit session review");
    }
    return data.data;
  },

  async reportSessionAbuse(
    sessionId: string,
    payload: ReportSessionAbusePayload,
  ): Promise<SessionDisputeDetails> {
    const { data } = await apiClient.post<ApiResponse<SessionDisputeDetails>>(
      API_ENDPOINTS.SESSIONS.REPORT_SESSION(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to submit abuse report");
    }
    return data.data;
  },

  async assignAiInterview(
    sessionId: string,
    payload: AssignAiInterviewPayload,
  ): Promise<SessionProposalDetails> {
    const { data } = await apiClient.post<ApiResponse<SessionProposalDetails>>(
      API_ENDPOINTS.SESSIONS.ASSIGN_AI_INTERVIEW(sessionId),
      payload,
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to assign AI interview");
    }
    return data.data;
  },

  async getLiveRoomDetails(sessionId: string, signal?: AbortSignal): Promise<LiveRoomDetails> {
    const { data } = await apiClient.get<ApiResponse<LiveRoomDetails>>(
      API_ENDPOINTS.SESSIONS.LIVE_ROOM_DETAILS(sessionId),
      { signal },
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to load live room details");
    }
    return data.data;
  },

  async joinLiveRoom(sessionId: string): Promise<LiveRoomDetails> {
    const { data } = await apiClient.post<ApiResponse<LiveRoomDetails>>(
      API_ENDPOINTS.SESSIONS.JOIN_LIVE_ROOM(sessionId),
    );
    if (!data.data) {
      throw new Error(data.message || "Failed to enter live room");
    }
    return data.data;
  },
};
