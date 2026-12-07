import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill } from "../../../../../components/ui";
import { courses } from "../../../../../lib/catalog";

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = courses.find(c => c.slug === id || c.id === id);
  if (!course) return notFound();
  const lessons = ["Introduction & setup", "Core concepts", "Hands-on practice", "Project build", "Review & next steps"];
  return (
    <div>
      <PageHead eyebrow="Course player" title={course.title} lead="Watch lessons, take notes, and track your progress. Mentor AI is available in the sidebar for rank D+ learners." actions={<RankPill rank={course.rank} />} />
      <div className="two-col" style={{gridTemplateColumns:"minmax(0,1.4fr) minmax(0,.8fr)"}}>
        <div className="stack">
          <div className="panel" style={{overflow:"hidden"}}>
            <div style={{background:"#1a2430", color:"#fff", aspectRatio:"16/9", display:"grid", placeItems:"center", padding:24}}>
              <div style={{textAlign:"center"}}>
                <div style={{width:64,height:64,borderRadius:"50%", border:"2px solid rgba(255,255,255,.5)", display:"grid", placeItems:"center", margin:"0 auto 14px", fontSize:22}}>▶</div>
                <p style={{fontWeight:700, fontSize:18, marginBottom:6}}>Lesson player</p>
                <p style={{color:"rgba(255,255,255,.7)", fontSize:14}}>Video/content player placeholder · {course.title}</p>
              </div>
            </div>
            <div className="panel-pad">
              <p className="dash-card-label">Current lesson</p>
              <h2 style={{fontSize:22, fontWeight:750, marginBottom:8}}>Core concepts</h2>
              <p style={{fontSize:15, color:"var(--ink-muted)", lineHeight:1.75}}>Work through the lesson, then complete the quiz to lock in the concept. Your progress updates in real time.</p>
            </div>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">Notes</p>
            <textarea className="input" rows={5} placeholder="Write your notes here..." style={{minHeight:120, paddingTop:12}} />
            <p className="help">Notes are saved to your account (demo UI).</p>
          </div>
        </div>
        <div className="stack">
          <div className="panel panel-pad">
            <p className="dash-card-label">Lessons</p>
            <ul className="row-list">
              {lessons.map((l,i)=>(
                <li key={l} className="row-item" style={{padding:"12px 0"}}>
                  <div style={{display:"flex", gap:12, alignItems:"flex-start"}}>
                    <span style={{width:24,height:24,borderRadius:999, background:i<2?"#ECF9F1":i===2?"#EAF2FF":"#F3F5F2", color:i<2?"#16A34A":i===2?"#2563EB":"#7C8792", display:"grid", placeItems:"center", fontSize:11, fontWeight:800, flexShrink:0}}>{i<2?"✓":i+1}</span>
                    <span style={{fontSize:14, fontWeight:i===2?700:500, color:i===2?"var(--ink)":"var(--ink-muted)"}}>{l}</span>
                  </div>
                </li>
              ))}
            </ul>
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
