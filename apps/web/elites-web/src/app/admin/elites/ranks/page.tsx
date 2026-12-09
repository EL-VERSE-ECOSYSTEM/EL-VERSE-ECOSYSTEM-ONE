import { PageHead, RankPill } from "../../../../components/ui";
import { getRanks } from "../../../../lib/api";
export const dynamic = "force-dynamic";
const order = ["E","D","C","B","A","S"];
export default async function AdminRanks() {
  const ranks = await getRanks();
  return (
    <div>
      <PageHead eyebrow="Admin · Ranks" title="Rank oversight." lead="Tutors promote up to B only. A and S require Mastery Director approval. Rank S is the only rank eligible for mentor promotion (stack-scoped)." />
      <div className="panel"><div className="table-wrap">
        <table className="table"><thead><tr><th>Rank</th><th>Label</th><th>Rule</th></tr></thead><tbody>
          {order.map(r => { const m:any = (ranks as any[]).find((x:any)=>x.rank===r); return (
            <tr key={r}><td><RankPill rank={r as any} /></td><td className="t-strong">{m?.label || r}</td><td style={{fontSize:13,color:"var(--ink-muted)"}}>{m?.note || ""}</td></tr>
          );})}
        </tbody></table>
      </div></div>
      <p className="form-note" style={{marginTop:12}}>Promotion authority: E→D auto · D→C tutor · C→B tutor · B→A Mastery Director · A→S Mastery Director. Mentor eligibility: <strong>Rank S only</strong>.</p>
    </div>
  );
}
