import Link from "next/link";
import { PageHead, RankPill } from "../../components/ui";
import { getOverview, getEnrollments } from "../../lib/api";

export const dynamic = "force-dynamic";

const rankInfo: Record<string, { label: string; note: string; color: string; bg: string }> = {
  S: { label: "Elite", note: "Top performer. Can lead, ship, and become a mentor.", color: "#C89B2C", bg: "#FBF6E7" },
  A: { label: "Advanced", note: "Solves hard problems and mentors others.", color: "#7C3AED", bg: "#F3EEFF" },
  B: { label: "Proficient", note: "Real projects and core systems.", color: "#2563EB", bg: "#EAF2FF" },
  C: { label: "Intermediate", note: "Builds with guidance and solid fundamentals.", color: "#16A34A", bg: "#ECF9F1" },
  D: { label: "Beginner+", note: "Basics in place, building consistency.", color: "#5E6B78", bg: "#F3F5F2" },
  E: { label: "Novice", note: "Starting the path with foundations.", color: "#7C8792", bg: "#F6F7F4" },
};
const nextOf: Record<string,string> = {E:"D",D:"C",C:"B",B:"A",A:"S",S:"S"};

export default async function LearnDashboard() {
  const overview = await getOverview();
  // In production the user id comes from auth; for now we read enrollments for the current session via API.
  const enrollments = await getEnrollments("me");
  const primary = enrollments[0];
  const rank = (primary?.rank || "E") as keyof typeof rankInfo;
  const progress = primary?.progress ?? 0;
  const nextRank = nextOf[rank] || "D";
  const r = rankInfo[rank] || rankInfo.E;
  const name = "Learner"; // replaced by real profile from Supabase auth in production

  return (
    <div>
      <PageHead eyebrow="Learner dashboard" title={`Welcome back.`} lead={`Track your rank, courses, and mentorship in real time.${overview?.tagline ? " " + overview.tagline : ""}`} actions={<Link className="btn btn-primary btn-learner btn-arrow btn-sm" href="/learn/mentor-ai">Ask Mentor AI</Link>} />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Current rank</p><p className="kpi-value" style={{color:r.color}}>{rank}</p><p className="kpi-note">{r.label}</p></div>
        <div className="kpi"><p className="kpi-label">Progress to {nextRank}</p><p className="kpi-value">{progress}%</p><p className="kpi-note">From your enrollments</p></div>
        <div className="kpi"><p className="kpi-label">Track</p><p className="kpi-value" style={{fontSize:22}}>{primary?.track_slug || "—"}</p><p className="kpi-note">Active track</p></div>
        <div className="kpi"><p className="kpi-label">Enrollments</p><p className="kpi-value">{enrollments.length}</p><p className="kpi-note">Active</p></div>
      </div>
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Your rank path</p>
          <div style={{display:"flex", alignItems:"center", gap:16, margin:"10px 0 18px"}}>
            <span className="rank-big" style={{color:r.color}}>{rank}</span>
            <div><p style={{fontWeight:750, fontSize:18}}>{r.label}</p><p style={{color:"var(--ink-muted)", fontSize:14, lineHeight:1.7}}>{r.note}</p></div>
          </div>
          <div className="panel-progress">
            <div className="panel-progress-head"><span>Progress to {nextRank} rank</span><span className="panel-progress-num">{progress}%</span></div>
            <div className="progress-track" role="meter" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span className="progress-fill" style={{width:`${progress}%`}} /></div>
          </div>
          <div style={{marginTop:18}}><Link className="btn btn-soft btn-sm btn-arrow" href="/learn/progress">View full progress</Link></div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Quick actions</p>
          <div className="row-list" style={{margin:"0 -8px"}}>
            {[{h:"/learn/courses",t:"Browse courses",d:"Courses matched to your rank"},{h:"/learn/mentor-ai",t:"Open Mentor AI",d:"Get unstuck and plan next steps"},{h:"/learn/mentors",t:"Find a mentor",d:"Book a 1:1 session (Rank B+)"},{h:"/learn/sessions",t:"My sessions",d:"Upcoming and past sessions"}].map(x=>(
              <Link key={x.h} href={x.h} className="row-item" style={{padding:"14px 8px", textDecoration:"none"}}>
                <div><p className="row-title">{x.t}</p><p className="row-meta">{x.d}</p></div><span style={{color:"var(--ink-faint)"}}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
