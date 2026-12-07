import Link from "next/link";
import type { Rank, SessionStatus } from "../lib/types";

export const rankMeta: Record<Rank, { label: string; note: string; color: string; bg: string; order: number }> = {
  S: { label: "Elite", note: "Top performer. Can lead, ship, and become a mentor.", color: "#C89B2C", bg: "#FBF6E7", order: 6 },
  A: { label: "Advanced", note: "Solves hard problems and mentors others.", color: "#7C3AED", bg: "#F3EEFF", order: 5 },
  B: { label: "Proficient", note: "Real projects and core systems.", color: "#2563EB", bg: "#EAF2FF", order: 4 },
  C: { label: "Intermediate", note: "Builds with guidance and solid fundamentals.", color: "#16A34A", bg: "#ECF9F1", order: 3 },
  D: { label: "Beginner+", note: "Basics in place, building consistency.", color: "#5E6B78", bg: "#F3F5F2", order: 2 },
  E: { label: "Novice", note: "Starting the path with foundations.", color: "#7C8792", bg: "#F6F7F4", order: 1 },
};

export const rankOrder: Rank[] = ["E", "D", "C", "B", "A", "S"];

export function rankGte(a: Rank, b: Rank) { return rankMeta[a].order >= rankMeta[b].order; }

export function RankPill({ rank }: { rank: Rank }) {
  const r = rankMeta[rank];
  return <span className="rank-pill" style={{ color: r.color, background: r.bg, border: `1px solid ${r.color}33` }}>{rank} RANK</span>;
}

export function StatusPill({ status }: { status: SessionStatus | string }) {
  const map: Record<string, { c: string; bg: string; label: string }> = {
    confirmed: { c: "#157a42", bg: "#ECF9F1", label: "Confirmed" },
    completed: { c: "#1d55cf", bg: "#EDF3FF", label: "Completed" },
    pending_payment: { c: "#A07A18", bg: "#FBF6E7", label: "Pending payment" },
    in_progress: { c: "#6a35c9", bg: "#F4F0FF", label: "In progress" },
    cancelled: { c: "#8A3A3A", bg: "#FBECEC", label: "Cancelled" },
    no_show: { c: "#6B7280", bg: "#F3F4F6", label: "No show" },
    active: { c: "#157a42", bg: "#ECF9F1", label: "Active" },
    pending: { c: "#A07A18", bg: "#FBF6E7", label: "Pending" },
    submitted: { c: "#1d55cf", bg: "#EDF3FF", label: "Submitted" },
    in_review: { c: "#6a35c9", bg: "#F4F0FF", label: "In review" },
    approved: { c: "#157a42", bg: "#ECF9F1", label: "Approved" },
    rejected: { c: "#8A3A3A", bg: "#FBECEC", label: "Rejected" },
    suspended: { c: "#A07A18", bg: "#FBF6E7", label: "Suspended" },
  };
  const s = map[status] || { c: "#5E6B78", bg: "#F3F5F2", label: status };
  return <span className="status-pill" style={{ color: s.c, background: s.bg, border: `1px solid ${s.c}22` }}>{s.label}</span>;
}

export function PageHead({ eyebrow, title, lead, actions }: { eyebrow: string; title: string; lead: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-lead">{lead}</p>
      </div>
      {actions ? <div className="page-head-actions">{actions}</div> : null}
    </div>
  );
}

export function Gate({ minRank, currentRank, title, children }: { minRank: Rank; currentRank: Rank; title: string; children: React.ReactNode }) {
  if (rankGte(currentRank, minRank)) return <>{children}</>;
  return (
    <div className="gate">
      <div className="gate-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 118 0v3"/></svg>
      </div>
      <div>
        <p className="gate-title">{title}</p>
        <p className="gate-text">This unlocks at <strong>{minRank} rank</strong>. You’re currently <strong>{currentRank} rank</strong>. Keep building—your next step is on your dashboard.</p>
        <Link className="btn btn-soft btn-sm btn-arrow" href="/learn/progress" style={{ marginTop: 12 }}>See how to rank up</Link>
      </div>
    </div>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      <p className="empty-text">{text}</p>
    </div>
  );
}
