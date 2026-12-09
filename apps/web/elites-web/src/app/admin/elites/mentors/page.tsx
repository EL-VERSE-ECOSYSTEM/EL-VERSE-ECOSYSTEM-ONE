import { PageHead, RankPill } from "../../../../components/ui";
import { getMentors } from "../../../../lib/api";
export const dynamic = "force-dynamic";
export default async function AdminMentors() {
  const mentors = await getMentors();
  return (
    <div>
      <PageHead eyebrow="Admin · Mentors" title="Mentors." lead="Mentors are Rank S learners promoted per stack. Data loads from backend/Supabase." />
      <div className="panel"><div className="table-wrap">
        {mentors.length === 0 ? <div className="empty"><p className="empty-title">No mentors</p><p className="empty-text">Approved Rank S mentors will appear here.</p></div> :
        <table className="table"><thead><tr><th>Name</th><th>Stack</th><th>Rank</th><th>Rate</th><th>Status</th></tr></thead><tbody>
          {mentors.map(m => <tr key={m.id}><td className="t-strong">{m.name}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{m.role}</div></td><td>{(m.stack||[]).join(", ") || m.focus || "—"}</td><td><RankPill rank={(m.rank||"S") as any} /></td><td>{m.hourly_rate?`₦${Number(m.hourly_rate).toLocaleString()}/hr`:"—"}</td><td>{m.status||"active"}</td></tr>)}
        </tbody></table>}
      </div></div>
    </div>
  );
}
