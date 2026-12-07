import { AppShell } from "../../components/app-shell";
import { currentLearner as learner } from "../../lib/demo";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      brand="Learner space"
      brandHref="/learn"
      accent="blue"
      user={{ name: learner.name, meta: `${learner.rank} rank · ${learner.stack}` }}
      groups={[
        { label: "Learn", items: [
          { href: "/learn", label: "Dashboard" },
          { href: "/learn/courses", label: "Courses" },
          { href: "/learn/ide", label: "IDE" },
          { href: "/learn/progress", label: "Progress" },
        ]},
        { label: "Mentorship", items: [
          { href: "/learn/mentor-ai", label: "Mentor AI" },
          { href: "/learn/mentors", label: "Mentors" },
          { href: "/learn/sessions", label: "My sessions" },
        ]},
        { label: "Account", items: [
          { href: "/learn/certificates", label: "Certificates" },
          { href: "/learn/settings", label: "Settings" },
        ]},
      ]}
    >
      {children}
    </AppShell>
  );
}
