import { PageHead, RankPill, StatusPill } from "../../../../components/ui";
import { applications } from "../../../../lib/catalog";

export default function ApplicationsPage() {
  return (
    <div>
      <PageHead eyebrow="Mentor applications" title="Review mentor applications." lead="Only Rank S learners are eligible. Approve to grant mentor role for the requested stack only." />
      <div className="panel">
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Applicant</th><th>Stack</th><th>Rank</th><th>Pitch</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{applications.map(a => {
            const eligible = a.rank === "S";
            return (
              <tr key={a.id}>
                <td className="t-strong">{a.userName}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{a.createdAt}</div></td>
                <td>{a.stack}</td>
                <td><RankPill rank={a.rank} /></td>
                <td style={{maxWidth:320}}>{a.pitch}{!eligible && <div style={{marginTop:6,fontSize:12,color:"#A05A2C",fontWeight:700}}>Not eligible — Rank S required</div>}</td>
                <td><StatusPill status={a.status} /></td>
                <td><div style={{display:"flex",gap:8}}><button className="btn btn-soft btn-sm" type="button">Reject</button><button className="btn btn-primary btn-sm" type="button" style={{background: eligible?"var(--tutor)":"#9CA8A2"}} disabled={!eligible}>Approve</button></div></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </div>
    </div>
  );
}
