import { PageHead, RankPill } from "../../../components/ui";
import { getRanks, getEnrollments } from "../../../lib/api";

export const dynamic = "force-dynamic";
const order = ["E","D","C","B","A","S"] as const;

export default async function ProgressPage() {
  const ranks = await getRanks();
  const enrollments = await getEnrollments("me");
  const primary = enrollments[0];
  const current = (primary?.rank || "E") as typeof order[number];
  const progress = primary?.progress ?? 0;
  const idx = Math.max(0, order.indexOf(current));
  return (
    <div>
      <PageHead eyebrow="My progress" title="See how far you’ve come." lead="Your rank reflects real work: projects, consistency, and mentor feedback. Everything here loads from the backend." actions={<RankPill rank={current} />} />
      <div className="panel panel-pad" style={{marginBottom:20}}>
        <p className="dash-card-label">Rank path (E to S)</p>
        <div className="rank-path">
          {order.map((r, i) => {
            const meta = (ranks as any[]).find((x:any)=>x.rank===r);
            const state = i < idx ? "done" : i === idx ? "current" : "todo";
            return (
              <div key={r} className={`rank-node ${state}`}>
                <span className="rank-node-letter">{r}</span>
                <p className="rank-node-label">{meta?.label || r}</p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Current standing</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Current rank</span><span className="panel-row-value"><RankPill rank={current} /></span></div>
            <div className="panel-row"><span className="panel-row-label">Track</span><span className="panel-row-value">{primary?.track_slug || "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Progress</span><span className="panel-row-value">{progress}%</span></div>
          </div>
          <div className="panel-progress" style={{marginTop:18}}>
            <div className="panel-progress-head"><span>Progress</span><span className="panel-progress-num">{progress}%</span></div>
            <div className="progress-track" role="meter" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span className="progress-fill" style={{width:`${progress}%`}} /></div>
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Promotion rules</p>
          <ul className="list-clean">
            {[
              "E → D: 25% course + pass quiz (auto)",
              "D → C: 50% course + pass project (tutor can promote)",
              "C → B: 75% + capstone (tutor can promote)",
              "B → A: 90% + paid project (Mastery Director)",
              "A → S: 100% + 3 paid projects + peer review >= 4.5 (Mastery Director)",
              "Only Rank S can become a Tutor/Mentor (stack-scoped).",
            ].map(x => <li key={x}><span className="list-check" aria-hidden="true">✓</span><span>{x}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
