import Link from "next/link";
import { PageHead, RankPill, rankGte } from "../../../components/ui";
import { courses } from "../../../lib/catalog";
import { currentLearner } from "../../../lib/demo";

export default function CoursesPage() {
  const user = currentLearner;
  return (
    <div>
      <PageHead eyebrow="Courses" title="Learn by building." lead="Courses are gated by rank. You can access courses at or below your current rank." actions={<span className="role-pill"><span className="dot dot-blue" />Your rank: {user.rank}</span>} />
      <div className="three-col">
        {courses.map((c) => {
          const locked = !rankGte(user.rank, c.rank);
          return (
            <article className="panel panel-pad" key={c.id} style={{opacity: locked ? 0.72 : 1}}>
              <div style={{display:"flex", justifyContent:"space-between", gap:10, marginBottom:14}}>
                <RankPill rank={c.rank} />
                <span className="track-duration">{c.duration}</span>
              </div>
              <p className="track-tag tag-blue" style={{display:"inline-flex", marginBottom:10}}>{c.stack}</p>
              <h2 className="track-name" style={{fontSize:22}}>{c.title}</h2>
              <p className="track-desc">{c.summary}</p>
              <ul className="track-outcomes" style={{marginBottom:18}}>
                {c.outcomes.map(o => <li key={o}><span className="check" aria-hidden="true">✓</span>{o}</li>)}
              </ul>
              <div className="track-footer">
                <span className="track-modules">{c.lessons} lessons · {c.price === 0 ? "Free" : `₦${c.price.toLocaleString()}`}</span>
                {locked ? <span className="status-pill" style={{color:"#7C8792", background:"#F6F7F4", border:"1px solid #E3E7E2"}}>Locked</span> : <Link className="btn btn-soft btn-sm" href={`/learn/courses/${c.slug}`}>Open</Link>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
