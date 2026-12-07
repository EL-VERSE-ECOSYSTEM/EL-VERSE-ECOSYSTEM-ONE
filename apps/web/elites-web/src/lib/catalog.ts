import type { Course, MentorProfile, MentorSession, MentorApplication } from "./types";

export const courses: Course[] = [
  { id: "c1", slug: "html-css-foundations", title: "HTML & CSS Foundations", stack: "Frontend", rank: "E", price: 0, lessons: 18, duration: "3 weeks", summary: "Build solid web foundations with semantic HTML and modern CSS layout.", outcomes: ["Semantic pages", "Flexbox & Grid", "Responsive layouts"] },
  { id: "c2", slug: "javascript-essentials", title: "JavaScript Essentials", stack: "Frontend", rank: "D", price: 15000, lessons: 24, duration: "4 weeks", summary: "Understand the language that powers the web: types, functions, DOM, and async.", outcomes: ["Clean JS", "DOM skills", "Async basics"] },
  { id: "c3", slug: "react-builder", title: "React Builder", stack: "Frontend", rank: "C", price: 25000, lessons: 28, duration: "5 weeks", summary: "Build real interfaces with components, state, and modern React patterns.", outcomes: ["Component thinking", "State management", "Project app"] },
  { id: "c4", slug: "frontend-capstone", title: "Frontend Capstone", stack: "Frontend", rank: "B", price: 30000, lessons: 12, duration: "4 weeks", summary: "Ship a portfolio-grade frontend project with mentor review.", outcomes: ["Real product", "Code review", "Portfolio proof"] },
  { id: "c5", slug: "api-design-node", title: "API Design with Node.js", stack: "Backend", rank: "C", price: 25000, lessons: 22, duration: "5 weeks", summary: "Design and build REST APIs with validation, auth, and databases.", outcomes: ["REST APIs", "Auth", "Postgres"] },
  { id: "c6", slug: "system-design-practice", title: "System Design Practice", stack: "Backend", rank: "A", price: 45000, lessons: 16, duration: "6 weeks", summary: "Design reliable systems and make tradeoffs like a senior engineer.", outcomes: ["Architecture", "Scaling", "Tradeoffs"] },
];

export const mentors: MentorProfile[] = [
  { id: "m-1", name: "Amara Osei", role: "Senior Frontend Engineer", stack: ["React", "Frontend"], rank: "S", rating: 4.9, reviews: 38, hourlyRate: 15000, currency: "NGN", status: "active", bio: "Helps learners turn rough ideas into clean, accessible interfaces.", timezone: "Africa/Lagos" },
  { id: "m-2", name: "Daniel Mensah", role: "Backend Architect", stack: ["Node.js", "Backend"], rank: "S", rating: 4.8, reviews: 31, hourlyRate: 18000, currency: "NGN", status: "active", bio: "Teaches practical backend engineering: APIs, data, and reliable systems.", timezone: "Africa/Accra" },
  { id: "m-3", name: "Lina Park", role: "Fullstack Lead", stack: ["Fullstack", "React", "Node.js"], rank: "S", rating: 5.0, reviews: 22, hourlyRate: 20000, currency: "NGN", status: "active", bio: "Guides builders from idea to shipped product with calm, clear feedback.", timezone: "Africa/Lagos" },
  { id: "m-4", name: "Kwesi Boateng", role: "DevOps Engineer", stack: ["DevOps", "Cloud"], rank: "S", rating: 4.7, reviews: 19, hourlyRate: 17000, currency: "NGN", status: "active", bio: "Makes deployment boring in the best way. Strong on Linux and CI/CD.", timezone: "Africa/Lagos" },
];

export const sessions: MentorSession[] = [
  { id: "s-1", mentorId: "m-1", mentorName: "Amara Osei", learnerName: "Ama", stack: "Frontend", topic: "React component structure review", scheduledAt: "2026-12-10T14:00:00Z", durationMin: 30, status: "confirmed", amount: 7500, currency: "NGN" },
  { id: "s-2", mentorId: "m-2", mentorName: "Daniel Mensah", learnerName: "Ama", stack: "Backend", topic: "API design for capstone", scheduledAt: "2026-12-13T10:00:00Z", durationMin: 45, status: "pending_payment", amount: 13500, currency: "NGN" },
  { id: "s-3", mentorId: "m-1", mentorName: "Amara Osei", learnerName: "Kofi", stack: "Frontend", topic: "Portfolio project feedback", scheduledAt: "2026-12-02T16:00:00Z", durationMin: 30, status: "completed", amount: 7500, currency: "NGN" },
];

export const applications: MentorApplication[] = [
  { id: "a-1", userName: "Chidi N.", stack: "Frontend", rank: "S", status: "submitted", pitch: "I've shipped 4 production React apps and mentored juniors for 2 years.", createdAt: "2026-12-05" },
  { id: "a-2", userName: "Tola A.", stack: "Backend", rank: "A", status: "submitted", pitch: "I want to teach Node.js basics.", createdAt: "2026-12-06" },
  { id: "a-3", userName: "Mariam S.", stack: "Fullstack", rank: "S", status: "in_review", pitch: "Fullstack builder with 3 paid projects and strong peer reviews.", createdAt: "2026-12-04" },
];
