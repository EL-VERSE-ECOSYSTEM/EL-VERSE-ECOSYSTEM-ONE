import { PageHead, RankPill } from "../../../../components/ui";
const eligible = [
  { name:"Lina Park", stack:"Fullstack", rank:"S" as const, projects:4, peer:4.8 },
  { name:"Amara Osei", stack:"Frontend", rank:"S" as const, projects:6, peer:4.9 },
];
export default function PromotionsPipeline() {
  return (
    <div>
      <PageHead eyebrow="S → Mentor pipeline" title="Eligible for mentor promotion." lead="Only Rank S learners are eligible to become mentors. MD reviews portfolio + teaching sample, then approves per stack." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Learner</th><th>Stack</th><th>Rank</th><th>Paid projects</th><th>Peer score</th><th>Action</th></tr></thead>
        <tbody>{eligible.map((e,i)=>(<tr key={i}><td className="t-strong">{e.name}</td><td>{e.stack}</td><td><RankPill rank={e.rank} /></td><td>{e.projects}</td><td>{e.peer}</td><td><button className="btn btn-primary btn-sm" type="button" style={{background:"var(--admin)"}}>Nominate / Review</button></td></tr>))}</tbody>
      </table></div></div>
      <p className="help" style={{marginTop:12}}>Rule: backend rejects mentor applications when rank ≠ S. Mentor role is granted per stack and suspended if rank drops below S.</p>
    </div>
  );
}
