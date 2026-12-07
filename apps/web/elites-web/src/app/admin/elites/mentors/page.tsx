import { PageHead, RankPill, StatusPill } from "../../../../components/ui";
import { mentors } from "../../../../lib/catalog";
export default function MentorsAdmin() {
  return (
    <div>
      <PageHead eyebrow="Mentors" title="Mentor roster." lead="Active mentors are Rank S and verified per stack. You can suspend or revoke access." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Mentor</th><th>Stacks</th><th>Rank</th><th>Rating</th><th>Rate</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{mentors.map(m => (
          <tr key={m.id}><td className="t-strong">{m.name}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{m.role}</div></td><td>{m.stack.join(", ")}</td><td><RankPill rank={m.rank} /></td><td>{m.rating} ({m.reviews})</td><td>₦{m.hourlyRate.toLocaleString()}</td><td><StatusPill status={m.status} /></td><td><button className="btn btn-soft btn-sm" type="button">Suspend</button></td></tr>
        ))}</tbody>
      </table></div></div>
    </div>
  );
}
