import { PageHead, RankPill } from "../../../../components/ui";
const rows = [
  { learner:"Ama Serwaa", stack:"Frontend", current:"C" as const, requested:"B" as const, actor:"Tutor", allowed:true },
  { learner:"Kofi T.", stack:"Backend", current:"B" as const, requested:"A" as const, actor:"Tutor", allowed:false },
  { learner:"Lina Park", stack:"Fullstack", current:"A" as const, requested:"S" as const, actor:"MD", allowed:true },
];
export default function RanksAdmin() {
  return (
    <div>
      <PageHead eyebrow="Rank management" title="Rank promotions & audit." lead="Tutors can promote up to B only. Promotions to A and S require MD, ELITES. All changes are logged to rank_history." />
      <div className="panel">
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Learner</th><th>Stack</th><th>Current</th><th>Requested</th><th>Actor</th><th>Rule</th><th>Action</th></tr></thead>
          <tbody>{rows.map((r,i)=>(
            <tr key={i}>
              <td className="t-strong">{r.learner}</td><td>{r.stack}</td><td><RankPill rank={r.current} /></td><td><RankPill rank={r.requested} /></td><td>{r.actor}</td>
              <td>{r.allowed ? <span style={{color:"#157a42", fontWeight:700}}>Allowed</span> : <span style={{color:"#A05A2C", fontWeight:700}}>Blocked (MD required)</span>}</td>
              <td><button className="btn btn-primary btn-sm" type="button" style={{background: r.allowed?"var(--admin)":"#9CA8A2"}} disabled={!r.allowed}>Approve</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      <p className="help" style={{marginTop:12}}>Backend rule: rejects promotions to A/S when actor is tutor (403). MD-only for A/S.</p>
    </div>
  );
}
