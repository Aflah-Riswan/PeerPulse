export interface ReviewEntity {
  id: string;
  sessionId: string;
  mentorId: string;
  studentId: string;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}
