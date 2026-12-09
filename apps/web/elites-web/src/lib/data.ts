export type Rank = "S" | "A" | "B" | "C" | "D" | "E";

export const rankInfo: Record<Rank, { label: string; note: string; color: string; bg: string }> = {
  S: { label: "S Rank", note: "Top performer. Builds, leads, and ships at a professional standard.", color: "#C89B2C", bg: "#FBF6E7" },
  A: { label: "A Rank", note: "Advanced. Solves hard problems independently and mentors others.", color: "#7C3AED", bg: "#F3EEFF" },
  B: { label: "B Rank", note: "Proficient. Comfortable with real projects and core systems.", color: "#2563EB", bg: "#EAF2FF" },
  C: { label: "C Rank", note: "Intermediate. Understands the fundamentals and builds with guidance.", color: "#16A34A", bg: "#ECF9F1" },
  D: { label: "D Rank", note: "Beginner+. Knows the basics and is building consistency.", color: "#5E6B78", bg: "#F3F5F2" },
  E: { label: "E Rank", note: "New learner. Starting the path with foundations and good habits.", color: "#7C8792", bg: "#F6F7F4" },
};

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

