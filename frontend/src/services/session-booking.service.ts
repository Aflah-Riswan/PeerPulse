import { API_ENDPOINTS } from "../constants/api.constants";
import type {
  AcceptSessionPayload,
  BookSessionPayload,
  OfferTeachPayload,
  ReactivateSessionPayload,
  ReactivateSessionResult,
  SessionProposalDetails,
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
};
