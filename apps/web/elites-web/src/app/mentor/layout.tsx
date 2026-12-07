import { AppShell } from "../../components/app-shell";
import { currentMentor } from "../../lib/demo";

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      brand="Mentor space"
      brandHref="/mentor"
      accent="green"
      user={{ name: currentMentor.name, meta: `Rank S mentor · ${currentMentor.stack}` }}
      groups={[
        { label: "Mentor", items: [
          { href: "/mentor", label: "Dashboard" },
          { href: "/mentor/requests", label: "Session requests" },
          { href: "/mentor/sessions", label: "Sessions" },
          { href: "/mentor/availability", label: "Availability" },
        ]},
        { label: "Teaching", items: [
          { href: "/mentor/courses", label: "My courses" },
          { href: "/mentor/learners", label: "Mentees" },
          { href: "/mentor/earnings", label: "Earnings" },
        ]},
        { label: "Account", items: [
          { href: "/mentor/profile", label: "Profile" },
        ]},
      ]}
    >
      {children}
    </AppShell>
  );
}
