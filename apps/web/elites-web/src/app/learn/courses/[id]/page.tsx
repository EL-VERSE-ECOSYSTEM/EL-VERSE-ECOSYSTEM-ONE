import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill, rankGte } from "../../../../components/ui";
import { courses } from "../../../../lib/catalog";
import { currentLearner } from "../../../../lib/demo";

export default async function CourseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = courses.find((c) => c.slug === id || c.id === id);
  if (!course) return notFound();
  const locked = !rankGte(currentLearner.rank, course.rank);

  return (
    <div>
      <PageHead eyebrow="Course" title={course.title} lead={course.summary} actions={<RankPill rank={course.rank} />} />
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">What you'll learn</p>
          <ul className="outcomes-list">
            {course.outcomes.map((o) => <li key={o}><span className="outcome-check" aria-hidden="true">✓</span><span>{o}</span></li>)}
          </ul>
          <div className="dash-divider" />
          <p className="dash-card-label">Course details</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Stack</span><span className="panel-row-value">{course.stack}</span></div>
            <div className="panel-row"><span className="panel-row-label">Level</span><span className="panel-row-value">{course.rank} rank</span></div>
            <div className="panel-row"><span className="panel-row-label">Lessons</span><span className="panel-row-value">{course.lessons}</span></div>
            <div className="panel-row"><span className="panel-row-label">Duration</span><span className="panel-row-value">{course.duration}</span></div>
            <div className="panel-row"><span className="panel-row-label">Price</span><span className="panel-row-value">{course.price === 0 ? "Free" : `₦${course.price.toLocaleString()}`}</span></div>
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Enroll</p>
          {locked ? (
            <div className="gate" style={{padding:20}}>
              <div>
                <p className="gate-title">Locked for your rank</p>
                <p className="gate-text">This course requires <strong>{course.rank} rank</strong>. You are <strong>{currentLearner.rank} rank</strong>.</p>
              </div>
            </div>
          ) : (
            <>
              <p style={{fontSize:15, color:"var(--ink-muted)", lineHeight:1.75, marginBottom:18}}>Enroll to start learning. Payment (when required) is handled by Paystack and confirmed by webhook before access is granted.</p>
              <div style={{display:"flex", gap:10, flexWrap:"wrap"}}>
                <Link className="btn btn-primary btn-learner btn-arrow" href={`/learn/courses/${course.slug}/player`}>Start learning</Link>
                <Link className="btn btn-soft" href="/learn/courses">Back to courses</Link>
              </div>
              <p className="help" style={{marginTop:14}}>Demo: the “Start learning” action opens the player. Production uses Paystack initialize → verify → enrollment.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
