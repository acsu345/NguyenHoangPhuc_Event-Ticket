export type EmailTone = 'Thân thiện' | 'Trang trọng' | 'Sôi nổi';
export type EmailPurpose = 'INVITATION' | 'REMINDER';

export interface AiEmailRequest {
  eventId: number;
  guestSegment: string;
  tone: EmailTone;
  recipientName?: string;
  purpose?: EmailPurpose;
}

export interface AiEmailResponse {
  subject: string;
  body: string;
  usedFallback?: boolean;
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
