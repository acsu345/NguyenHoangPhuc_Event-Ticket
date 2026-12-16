export type EmailTone = 'Thân thiện' | 'Trang trọng' | 'Sôi nổi';

export interface AiEmailRequest {
  eventId: number;
  guestSegment: string;
  tone: EmailTone;
  recipientName?: string;
}

export interface AiEmailResponse {
  subject: string;
  body: string;
}

export interface AiFeedbackSummaryResponse {
  eventId: number;
  totalResponses: number;
  averageRating: number;
  returnRatePercent: number;
  highlights: string[];
  improvements: string[];
  recommendations: string[];
}

export interface SurveyItem {
  id: number;
  eventId: number;
  userName: string;
  rating: number;
  comment: string;
  submittedAt: string;
}

export interface SurveyRequest {
  eventId: number;
  rating: number;
  comment: string;
}
