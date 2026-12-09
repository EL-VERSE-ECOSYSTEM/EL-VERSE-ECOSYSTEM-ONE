import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill } from "../../../../../components/ui";
import { getCourse } from "../../../../../lib/api";

export const dynamic = "force-dynamic";

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) return notFound();
  return (
    <div>
      <PageHead eyebrow="Course player" title={course.title} lead="Watch lessons, take notes, and track your progress. Mentor AI is available in the sidebar for rank D+ learners." actions={course.rank ? <RankPill rank={course.rank as any} /> : undefined} />
      <div className="two-col" style={{gridTemplateColumns:"minmax(0,1.4fr) minmax(0,.8fr)"}}>
        <div className="stack">
          <div className="panel" style={{overflow:"hidden"}}>
            <div style={{background:"#1a2430", color:"#fff", aspectRatio:"16/9", display:"grid", placeItems:"center", padding:24}}>
              <div style={{textAlign:"center"}}>
                <div style={{width:64,height:64,borderRadius:"50%", border:"2px solid rgba(255,255,255,.5)", display:"grid", placeItems:"center", margin:"0 auto 14px", fontSize:22}}>▶</div>
                <p style={{fontWeight:700, fontSize:18, marginBottom:6}}>Lesson player</p>
                <p style={{color:"rgba(255,255,255,.7)", fontSize:14}}>{course.title}</p>
              </div>
            </div>
            <div className="panel-pad">
              <p className="dash-card-label">Current lesson</p>
              <h2 style={{fontSize:22, fontWeight:750, marginBottom:8}}>Lesson content</h2>
              <p style={{fontSize:15, color:"var(--ink-muted)", lineHeight:1.75}}>Lesson content loads from the backend for this course.</p>
            </div>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">Notes</p>
            <textarea className="input" rows={5} placeholder="Write your notes here..." style={{minHeight:120, paddingTop:12}} />
            <p className="help">Notes are saved to your account.</p>
          </div>
        </div>
        <div className="stack">
          <div className="panel panel-pad">
            <p className="dash-card-label">Lessons</p>
            <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.7}}>Lessons for this course will appear here from the backend.</p>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">Mentor AI</p>
            <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.7, marginBottom:14}}>Stuck on this lesson? Ask Mentor AI for a clear explanation.</p>
            <Link className="btn btn-soft btn-sm btn-arrow" href="/learn/mentor-ai">Open Mentor AI</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
