export type Rank = "S" | "A" | "B" | "C" | "D" | "E";
export type SessionStatus = "pending_payment" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show";
export type PaymentPurpose = "course" | "subscription" | "mentorship_session";

export interface Course {
  id: string;
  slug: string;
  title: string;
  stack: string;
  rank: Rank;
  price: number;
  lessons: number;
  duration: string;
  summary: string;
  outcomes: string[];
}

export interface MentorProfile {
  id: string;
  name: string;
  role: string;
  stack: string[];
  rank: Rank;
  rating: number;
  reviews: number;
  hourlyRate: number;
  currency: string;
  status: "active" | "pending" | "suspended";
  bio: string;
  timezone: string;
}

export interface MentorSession {
  id: string;
  mentorId: string;
  mentorName: string;
  learnerName: string;
  stack: string;
  topic: string;
  scheduledAt: string;
  durationMin: number;
  status: SessionStatus;
  amount: number;
  currency: string;
}

export interface MentorApplication {
  id: string;
  userName: string;
  stack: string;
  rank: Rank;
  status: "submitted" | "in_review" | "approved" | "rejected";
  pitch: string;
  createdAt: string;
}
