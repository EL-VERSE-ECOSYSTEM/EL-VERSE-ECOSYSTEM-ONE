import Link from "next/link";
import { PageHead, RankPill, Gate } from "../../../components/ui";
import { mentors } from "../../../lib/catalog";
import { currentLearner } from "../../../lib/demo";

export default function MentorsPage() {
  const user = currentLearner;
  const canBook = ["B","A","S"].includes(user.rank); // B+ can access human mentors (peer/1:1 per spec)
  return (
    <div>
      <PageHead eyebrow="Mentors" title="Learn from people who ship." lead="Browse verified Rank S mentors. Booking is available to Rank B+ learners (peer mentoring at B, 1:1 access at S)." />
      {!canBook ? (
        <Gate minRank="B" currentRank={user.rank} title="Human mentors unlock at Rank B">
          <></>
        </Gate>
      ) : (
        <div className="three-col">
          {mentors.filter(m => m.status === "active").map((m) => (
            <article className="panel panel-pad" key={m.id}>
              <div style={{display:"flex", justifyContent:"space-between", gap:12, marginBottom:14}}>
                <div className={`mentor-avatar av-blue`} aria-hidden="true">{m.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</div>
                <RankPill rank={m.rank} />
              </div>
              <h2 className="mentor-name">{m.name}</h2>
              <p className="mentor-role">{m.role}</p>
              <p style={{fontSize:13, color:"var(--ink-muted)", margin:"10px 0"}}>{m.stack.join(" · ")}</p>
              <p className="mentor-bio" style={{marginBottom:16}}>{m.bio}</p>
              <div className="panel-rows" style={{marginBottom:16}}>
                <div className="panel-row"><span className="panel-row-label">Rating</span><span className="panel-row-value">{m.rating} ({m.reviews} reviews)</span></div>
                <div className="panel-row"><span className="panel-row-label">Rate</span><span className="panel-row-value">₦{m.hourlyRate.toLocaleString()}/hr</span></div>
              </div>
              <Link className="btn btn-primary btn-learner btn-sm btn-arrow" href={`/learn/mentors/${m.id}`}>View profile</Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
