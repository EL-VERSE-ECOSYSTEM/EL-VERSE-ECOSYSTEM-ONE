import Link from "next/link";
import { PageHead, RankPill } from "../../../components/ui";
import { getCourses } from "../../../lib/api";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await getCourses();
  return (
    <div>
      <PageHead eyebrow="Courses" title="Learn by building." lead="Courses load from the backend in real time. Access is gated by your rank on the server." />
      {courses.length === 0 ? (
        <div className="panel"><div className="empty"><p className="empty-title">No courses yet</p><p className="empty-text">Courses will appear here as soon as they are published in the backend.</p></div></div>
      ) : (
        <div className="three-col">
          {courses.map((c) => (
            <article className="panel panel-pad" key={c.id}>
              <div style={{display:"flex", justifyContent:"space-between", gap:10, marginBottom:14}}>
                {c.rank ? <RankPill rank={c.rank as any} /> : <span />}
                <span className="track-duration">{c.duration || ""}</span>
              </div>
              <p className="track-tag tag-blue" style={{display:"inline-flex", marginBottom:10}}>{c.stack || "Course"}</p>
              <h2 className="track-name" style={{fontSize:22}}>{c.title}</h2>
              <p className="track-desc">{c.summary || c.description || ""}</p>
              <ul className="track-outcomes" style={{marginBottom:18}}>
                {(c.outcomes || []).map(o => <li key={o}><span className="check" aria-hidden="true">✓</span>{o}</li>)}
              </ul>
              <div className="track-footer">
                <span className="track-modules">{c.lessons ? `${c.lessons} lessons · ` : ""}{!c.price ? "Free" : `₦${Number(c.price).toLocaleString()}`}</span>
                <Link className="btn btn-soft btn-sm" href={`/learn/courses/${c.slug || c.id}`}>Open</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
