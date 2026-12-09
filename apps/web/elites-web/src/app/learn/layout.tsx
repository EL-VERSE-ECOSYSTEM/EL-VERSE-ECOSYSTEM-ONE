import { LiveRefresh } from "../../components/live-refresh";
import { AppShell } from "../../components/app-shell";

const groups = [
  { label: "Learn", items: [
    { href: "/learn", label: "Dashboard" },
    { href: "/learn/courses", label: "Courses" },
    { href: "/learn/ide", label: "Code IDE" },
    { href: "/learn/progress", label: "My progress" },
  ]},
  { label: "Mentorship", items: [
    { href: "/learn/mentor-ai", label: "Mentor AI" },
    { href: "/learn/mentors", label: "Find a mentor" },
    { href: "/learn/sessions", label: "My sessions" },
  ]},
  { label: "Account", items: [
    { href: "/learn/certificates", label: "Certificates" },
    { href: "/learn/settings", label: "Settings" },
  ]},
];

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  const user = { name: "Learner", meta: "ELITES learner" };
  return <AppShell brand="Learner" brandHref="/learn" groups={groups} accent="blue" user={user}><LiveRefresh intervalMs={8000} />{children}</AppShell>;
}
