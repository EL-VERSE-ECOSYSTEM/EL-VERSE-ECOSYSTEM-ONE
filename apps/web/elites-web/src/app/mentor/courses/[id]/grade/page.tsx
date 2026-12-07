import { PageHead } from "../../../../../components/ui";
const queue = [
  { learner:"Ama Serwaa", item:"Capstone submission", status:"Needs review" },
  { learner:"Kofi T.", item:"Module 3 project", status:"Needs review" },
];
export default async function GradePage({ params }: { params: Promise<{id:string}> }) {
  await params;
  return (
    <div>
      <PageHead eyebrow="Grading" title="Review learner work." lead="Give clear, practical feedback. Tutors can promote learners up to Rank B." />
      <div className="panel">
        <div className="panel-head"><div><p className="panel-title">Submission queue</p><p className="panel-sub">Review and leave feedback.</p></div></div>
        <div className="row-list">
          {queue.map((q,i)=>(
            <div className="row-item" key={i}>
              <div><p className="row-title">{q.learner}</p><p className="row-meta">{q.item} · {q.status}</p></div>
              <div className="row-actions"><button className="btn btn-soft btn-sm" type="button">Request changes</button><button className="btn btn-primary btn-sm" type="button" style={{background:"var(--tutor)"}}>Approve</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
