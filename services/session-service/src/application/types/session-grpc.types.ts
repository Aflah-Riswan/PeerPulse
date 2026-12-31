export interface CreateInstantSessionGrpcInput {
  studentId: string;
  mentorId: string;
  topic: string;
  category: string;
  durationMinutes: number;
}

export interface GetSessionByIdGrpcInput {
  sessionId: string;
}

export interface SessionGrpcSummaryDto {
  id: string;
  liveRoomId: string;
  studentId: string;
  mentorId: string;
  topic: string;
  category: string;
  status: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}
