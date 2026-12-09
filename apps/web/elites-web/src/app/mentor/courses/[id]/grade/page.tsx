import { PageHead } from "../../../../../components/ui";
export default function GradePage() {
  return (
    <div>
      <PageHead eyebrow="Grading" title="Grade submissions." lead="Review learner work and assign a score. Tutors can promote up to Rank B only; A/S require Mastery Director approval." />
      <div className="panel"><div className="empty"><p className="empty-title">No submissions loaded</p><p className="empty-text">Submissions will load from the backend for this course.</p></div></div>
    </div>
  );
}
