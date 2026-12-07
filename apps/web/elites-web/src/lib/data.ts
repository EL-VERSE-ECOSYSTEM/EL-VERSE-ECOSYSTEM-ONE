export type Rank = "S" | "A" | "B" | "C" | "D" | "E";

export const rankInfo: Record<Rank, { label: string; note: string; color: string; bg: string }> = {
  S: { label: "S Rank", note: "Top performer. Builds, leads, and ships at a professional standard.", color: "#C89B2C", bg: "#FBF6E7" },
  A: { label: "A Rank", note: "Advanced. Solves hard problems independently and mentors others.", color: "#7C3AED", bg: "#F3EEFF" },
  B: { label: "B Rank", note: "Proficient. Comfortable with real projects and core systems.", color: "#2563EB", bg: "#EAF2FF" },
  C: { label: "C Rank", note: "Intermediate. Understands the fundamentals and builds with guidance.", color: "#16A34A", bg: "#ECF9F1" },
  D: { label: "D Rank", note: "Beginner+. Knows the basics and is building consistency.", color: "#5E6B78", bg: "#F3F5F2" },
  E: { label: "E Rank", note: "New learner. Starting the path with foundations and good habits.", color: "#7C8792", bg: "#F6F7F4" },
};

export const tracks = [
  {
    slug: "frontend-engineering",
    name: "Frontend Engineering",
    level: "E to A",
    duration: "16 weeks",
    color: "blue" as const,
    description: "Build fast, accessible interfaces with HTML, CSS, JavaScript, React, and product thinking.",
    outcomes: ["Responsive UI", "React apps", "Portfolio projects"],
    modules: ["Web foundations", "Modern JavaScript", "React & state", "Testing & performance", "Capstone project"],
  },
  {
    slug: "backend-engineering",
    name: "Backend Engineering",
    level: "E to A",
    duration: "18 weeks",
    color: "green" as const,
    description: "Design reliable APIs, data models, and services with Node.js, databases, and production practices.",
    outcomes: ["REST APIs", "Database design", "Auth & deployment"],
    modules: ["Programming fundamentals", "APIs & data", "Auth & security", "Systems & scale", "Capstone project"],
  },
  {
    slug: "fullstack-builder",
    name: "Fullstack Builder",
    level: "D to S",
    duration: "24 weeks",
    color: "purple" as const,
    description: "Go end to end: ship a real product with a solid frontend, backend, and deployment pipeline.",
    outcomes: ["End-to-end apps", "Team workflow", "Production habits"],
    modules: ["Frontend core", "Backend core", "Product architecture", "Deployment & CI", "Team capstone"],
  },
  {
    slug: "mobile-development",
    name: "Mobile Development",
    level: "E to A",
    duration: "16 weeks",
    color: "blue" as const,
    description: "Create useful mobile apps with solid UX, offline patterns, and app store-ready delivery.",
    outcomes: ["Cross-platform apps", "Native patterns", "Shipped app"],
    modules: ["Mobile basics", "UI & navigation", "Data & offline", "Device features", "Capstone app"],
  },
  {
    slug: "data-and-ai",
    name: "Data & AI Foundations",
    level: "D to S",
    duration: "20 weeks",
    color: "purple" as const,
    description: "Learn practical data work and applied AI: from Python and analysis to LLM-powered features.",
    outcomes: ["Python & data", "Model basics", "AI features"],
    modules: ["Python foundations", "Data analysis", "ML essentials", "LLM apps & RAG", "Capstone project"],
  },
  {
    slug: "devops-and-cloud",
    name: "DevOps & Cloud",
    level: "C to S",
    duration: "14 weeks",
    color: "green" as const,
    description: "Ship with confidence: Linux, CI/CD, containers, cloud, and the habits that keep systems healthy.",
    outcomes: ["CI/CD pipelines", "Containers", "Cloud deploys"],
    modules: ["Linux & networking", "Containers", "CI/CD", "Cloud fundamentals", "Reliability project"],
  },
];

export const mentors = [
  { name: "Amara Osei", role: "Senior Frontend Engineer", focus: "Frontend & product UI", rank: "S" as Rank, accent: "blue" as const, bio: "8 years building web products. Helps learners turn rough ideas into clean interfaces." },
  { name: "Daniel Mensah", role: "Backend Architect", focus: "APIs, systems, databases", rank: "S" as Rank, accent: "green" as const, bio: "Designs reliable services and teaches the habits that make software last." },
  { name: "Lina Park", role: "Fullstack Lead", focus: "From idea to shipped product", rank: "A" as Rank, accent: "purple" as const, bio: "Guides builders through the full stack with a calm, practical approach." },
  { name: "Kwesi Boateng", role: "DevOps Engineer", focus: "Cloud, CI/CD, reliability", rank: "A" as Rank, accent: "green" as const, bio: "Makes deployment feel boring—in the best way. Strong on fundamentals." },
];

export const testimonials = [
  { quote: "I went from copying tutorials to shipping my first real client page. The weekly mentor check-ins made the difference.", name: "Efua A.", meta: "Frontend track · now B rank", accent: "blue" as const },
  { quote: "The rank system is honest. You know exactly where you stand and what to practice next. No fluff.", name: "Kofi T.", meta: "Backend track · now C rank", accent: "green" as const },
  { quote: "Mentor AI helped me debug at midnight, and my mentor helped me understand why the fix worked.", name: "Mariam S.", meta: "Fullstack track · now D rank", accent: "purple" as const },
];

export const faqs = [
  { q: "What do the ranks mean?", a: "Ranks show your current level, from E (new learner) to S (top performer). You move up by completing projects, passing reviews, and showing consistent skill—not by time spent." },
  { q: "Who is ELITES for?", a: "People who want a real tech career: complete beginners starting at E, and growing developers who want structure, feedback, and a path to S." },
  { q: "How does mentorship work?", a: "You learn in a track with a mentor who reviews your work, unblocks you, and sets clear next steps. You're not learning alone." },
  { q: "What is Mentor AI?", a: "Mentor AI is your always-on learning companion. It explains concepts, reviews your approach, and suggests what to learn next—based on your rank and track." },
  { q: "Do I need experience to start?", a: "No. E rank is designed for beginners. You start with foundations and build up with projects from day one." },
];

export const stats = [
  { value: "6", label: "learning tracks", note: "built around real roles" },
  { value: "E → S", label: "clear rank path", note: "know where you stand" },
  { value: "1:1", label: "mentor guidance", note: "feedback that moves you" },
  { value: "24/7", label: "Mentor AI support", note: "help when you're stuck" },
];

export const learnerProgress = {
  name: "Ama",
  rank: "C" as Rank,
  nextRank: "B" as Rank,
  track: "Frontend Engineering",
  progress: 62,
  streakDays: 12,
  completedLessons: 34,
  totalLessons: 55,
  weeklyGoal: 5,
  weeklyDone: 3,
  nextLesson: "State management patterns",
  mentorNote: "Solid progress this week. Focus on clean component structure before moving to the capstone.",
};
