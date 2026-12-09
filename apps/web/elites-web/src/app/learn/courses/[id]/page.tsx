import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill } from "../../../../components/ui";
import { getCourse } from "../../../../lib/api";

export const dynamic = "force-dynamic";

export default async function CourseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) return notFound();

  return (
    <div>
      <PageHead eyebrow="Course" title={course.title} lead={course.summary || course.description || ""} actions={course.rank ? <RankPill rank={course.rank as any} /> : undefined} />
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">What you'll learn</p>
          {(course.outcomes && course.outcomes.length > 0) ? (
            <ul className="outcomes-list">
              {course.outcomes.map((o) => <li key={o}><span className="outcome-check" aria-hidden="true">✓</span><span>{o}</span></li>)}
            </ul>
          ) : <p style={{fontSize:14, color:"var(--ink-muted)"}}>Outcomes will appear here when published.</p>}
          <div className="dash-divider" />
          <p className="dash-card-label">Course details</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Stack</span><span className="panel-row-value">{course.stack || "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Level</span><span className="panel-row-value">{course.rank ? `${course.rank} rank` : "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Lessons</span><span className="panel-row-value">{course.lessons ?? "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Duration</span><span className="panel-row-value">{course.duration || "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Price</span><span className="panel-row-value">{!course.price ? "Free" : `₦${Number(course.price).toLocaleString()}`}</span></div>
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Enroll</p>
          <p style={{fontSize:15, color:"var(--ink-muted)", lineHeight:1.75, marginBottom:18}}>Enroll to start learning. When payment is required it is handled by Paystack and confirmed by webhook before access is granted.</p>
          <div style={{display:"flex", gap:10, flexWrap:"wrap"}}>
            <Link className="btn btn-primary btn-learner btn-arrow" href={`/learn/courses/${course.slug || course.id}/player`}>Start learning</Link>
            <Link className="btn btn-soft" href="/learn/courses">Back to courses</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
