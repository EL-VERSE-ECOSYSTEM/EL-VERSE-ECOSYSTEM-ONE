import { LiveRefresh } from "../../components/live-refresh";
import { AppShell } from "../../components/app-shell";

const groups = [
  { label: "Mentor", items: [
    { href: "/mentor", label: "Dashboard" },
    { href: "/mentor/requests", label: "Requests" },
    { href: "/mentor/sessions", label: "Sessions" },
    { href: "/mentor/availability", label: "Availability" },
  ]},
  { label: "Teaching", items: [
    { href: "/mentor/courses", label: "My courses" },
    { href: "/mentor/courses/new", label: "Create course" },
    { href: "/mentor/learners", label: "Learners" },
  ]},
  { label: "Account", items: [
    { href: "/mentor/earnings", label: "Earnings" },
    { href: "/mentor/profile", label: "Profile" },
  ]},
];

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  const user = { name: "Mentor", meta: "ELITES mentor · Rank S" };
  return <AppShell brand="Mentor" brandHref="/mentor" groups={groups} accent="green" user={user}><LiveRefresh intervalMs={8000} />{children}</AppShell>;
}
