export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ReviewRecord {
  id?: string | number;
  name: string;
  rating: number;
  review: string;
  created_at?: string;
}

export interface AnalyticsPayload {
  event_name: string;
  page_path: string;
  language: 'en' | 'hi';
  referrer: string | null;
}

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

export interface AdminUserSummary {
  id: string;
  email: string | null;
}
