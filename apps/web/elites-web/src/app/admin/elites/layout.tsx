import { AppShell } from "../../../components/app-shell";
import { currentAdmin } from "../../../lib/demo";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      brand="Admin · ELITES"
      brandHref="/admin/elites"
      accent="purple"
      user={{ name: currentAdmin.name, meta: "Supervision & operations" }}
      groups={[
        { label: "ELITES Admin", items: [
          { href: "/admin/elites", label: "Overview" },
          { href: "/admin/elites/mentor-applications", label: "Mentor applications" },
          { href: "/admin/elites/mentors", label: "Mentors" },
          { href: "/admin/elites/ranks", label: "Rank management" },
        ]},
        { label: "Operations", items: [
          { href: "/admin/elites/sessions", label: "Sessions" },
          { href: "/admin/elites/payouts", label: "Payouts" },
          { href: "/admin/elites/promotions", label: "S → Mentor pipeline" },
        ]},
      ]}
    >
      {children}
    </AppShell>
  );
}
