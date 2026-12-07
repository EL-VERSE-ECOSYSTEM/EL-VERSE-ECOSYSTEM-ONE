import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
const mine = [
  { id:"c1", title:"React Builder", status:"published", students:24 },
  { id:"c2", title:"Frontend Capstone Review", status:"draft", students:0 },
];
export default function MentorCourses() {
  return (
    <div>
      <PageHead eyebrow="My courses" title="Courses you teach." lead="Create and manage your courses. Publishing requires MD review per platform policy." actions={<Link className="btn btn-primary btn-sm" href="/mentor/courses/new" style={{background:"var(--tutor)"}}>Create course</Link>} />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Course</th><th>Students</th><th>Status</th><th></th></tr></thead>
        <tbody>{mine.map(c => (<tr key={c.id}><td className="t-strong">{c.title}</td><td>{c.students}</td><td><StatusPill status={c.status === "published" ? "active" : "pending"} /></td><td><Link className="btn btn-soft btn-sm" href={`/mentor/courses/${c.id}/grade`}>Grade</Link></td></tr>))}</tbody>
      </table></div></div>
    </div>
  );
}
