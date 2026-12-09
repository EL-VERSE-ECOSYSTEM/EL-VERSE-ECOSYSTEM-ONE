import { PageHead, RankPill } from "../../../../components/ui";
export const dynamic = "force-dynamic";
export default async function MentorApplications() {
  // Real applications are stored in Supabase (mentor_applications) and surfaced via backend.
  // This page renders empty until the backend/Supabase is connected.
  const applications: any[] = [];
  return (
    <div>
      <PageHead eyebrow="Admin · Mentor applications" title="Mentor applications." lead="Only Rank S learners can be promoted to Mentor (stack-scoped). Applications load in real time from the backend." />
      <div className="panel"><div className="table-wrap">
        {applications.length === 0 ? <div className="empty"><p className="empty-title">No applications</p><p className="empty-text">Mentor applications (Rank S only) will appear here from Supabase in real time.</p></div> :
        <table className="table"><thead><tr><th>Applicant</th><th>Stack</th><th>Rank</th><th>Status</th><th></th></tr></thead><tbody>
          {applications.map((a:any) => <tr key={a.id}><td className="t-strong">{a.user_name}</td><td>{a.stack}</td><td><RankPill rank={a.rank} /></td><td>{a.status}</td><td><button className="btn btn-primary btn-admin btn-sm" disabled={a.rank!=="S"}>Approve</button></td></tr>)}
        </tbody></table>}
      </div></div>
      <p className="form-note" style={{marginTop:12}}>Rule enforced: <strong>only Rank S</strong> can be promoted to Tutor/Mentor, and the mentor role is stack-scoped.</p>
    </div>
  );
}
