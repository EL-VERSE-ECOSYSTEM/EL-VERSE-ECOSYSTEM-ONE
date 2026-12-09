import { LiveRefresh } from "../../../components/live-refresh";
import { AppShell } from "../../../components/app-shell";

const groups = [
  { label: "Elites admin", items: [
    { href: "/admin/elites", label: "Overview" },
    { href: "/admin/elites/mentor-applications", label: "Mentor applications" },
    { href: "/admin/elites/mentors", label: "Mentors" },
    { href: "/admin/elites/sessions", label: "Sessions" },
  ]},
  { label: "Governance", items: [
    { href: "/admin/elites/ranks", label: "Rank oversight" },
    { href: "/admin/elites/promotions", label: "Promotions" },
    { href: "/admin/elites/payouts", label: "Payouts" },
  ]},
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = { name: "Admin", meta: "Mastery Director" };
  return <AppShell brand="Admin" brandHref="/admin/elites" groups={groups} accent="purple" user={user}><LiveRefresh intervalMs={8000} />{children}</AppShell>;
}
