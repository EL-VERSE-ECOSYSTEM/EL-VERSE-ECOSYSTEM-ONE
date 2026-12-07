import { PageHead, RankPill } from "../../../components/ui";
const learners = [
  { name:"Ama Serwaa", rank:"C" as const, stack:"Frontend", progress:62 },
  { name:"Kofi T.", rank:"D" as const, stack:"Frontend", progress:38 },
  { name:"Mariam S.", rank:"B" as const, stack:"Frontend", progress:81 },
];
export default function MenteesPage() {
  return (
    <div>
      <PageHead eyebrow="Mentees" title="Your learners." lead="Track learner progress and submit rank promotion recommendations. Tutors can promote up to Rank B only (A/S require MD)." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Learner</th><th>Stack</th><th>Rank</th><th>Progress</th><th>Action</th></tr></thead>
        <tbody>{learners.map(l => (
          <tr key={l.name}>
            <td className="t-strong">{l.name}</td><td>{l.stack}</td><td><RankPill rank={l.rank} /></td><td>{l.progress}%</td>
            <td><button className="btn btn-soft btn-sm" type="button">Recommend promotion</button></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      <p className="help" style={{marginTop:12}}>Rule enforced by backend: tutor promotions are limited to D→C and C→B. Attempts to promote to A/S return 403.</p>
    </div>
  );
}
