import Link from "next/link";
import { PageHead, RankPill, Gate } from "../../../components/ui";
import { getMentors } from "../../../lib/api";

export const dynamic = "force-dynamic";

export default async function MentorsPage() {
  const mentors = await getMentors();
  // Rank gating is enforced by backend/RLS; UI shows directory.
  return (
    <div>
      <PageHead eyebrow="Mentors" title="Learn from people who ship." lead="Browse verified Rank S mentors. Booking is available to Rank B+ learners (peer mentoring at B, 1:1 access at S)." />
      {mentors.length === 0 ? (
        <div className="panel"><div className="empty"><p className="empty-title">No mentors available yet</p><p className="empty-text">Verified mentors will appear here in real time once approved in the backend.</p></div></div>
      ) : (
        <div className="three-col">
          {mentors.filter(m => !m.status || m.status === "active").map((m) => (
            <article className="panel panel-pad" key={m.id}>
              <div style={{display:"flex", justifyContent:"space-between", gap:12, marginBottom:14}}>
                <div className={`mentor-avatar av-blue`} aria-hidden="true">{(m.name||"?").split(" ").map((n:string)=>n[0]).slice(0,2).join("")}</div>
                {m.rank && <RankPill rank={m.rank as any} />}
              </div>
              <h2 className="mentor-name">{m.name}</h2>
              <p className="mentor-role">{m.role}</p>
              {m.stack && m.stack.length > 0 && <p style={{fontSize:13, color:"var(--ink-muted)", margin:"10px 0"}}>{m.stack.join(" · ")}</p>}
              <p className="mentor-bio" style={{marginBottom:16}}>{m.bio}</p>
              <div className="panel-rows" style={{marginBottom:16}}>
                {m.rating != null && <div className="panel-row"><span className="panel-row-label">Rating</span><span className="panel-row-value">{m.rating} ({m.reviews || 0} reviews)</span></div>}
                {m.hourly_rate != null && <div className="panel-row"><span className="panel-row-label">Rate</span><span className="panel-row-value">₦{Number(m.hourly_rate).toLocaleString()}/hr</span></div>}
              </div>
              <Link className="btn btn-primary btn-learner btn-sm btn-arrow" href={`/learn/mentors/${m.id}`}>View profile</Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
