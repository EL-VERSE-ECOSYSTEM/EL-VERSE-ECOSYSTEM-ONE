import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourse } from '../../../lib/api';
import { SiteNav } from '../../../components/site-nav';
import { CoursePurchaseButton } from './purchase-button';
export const dynamic='force-dynamic';
export default async function PublicCoursePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const course=await getCourse(slug);if(!course)return notFound();return <main data-arm="elites" className="el-catalog-page"><SiteNav/><article className="el-course-detail"><Link className="el-course-back" href="/courses">← All courses</Link><p className="el-auth-eyebrow">{course.stack||'ELITES course'} · Rank {course.rank_required||course.rank||'E'}</p><h1>{course.title}</h1><p className="el-course-detail-copy">{course.summary||course.description}</p><div className="el-course-detail-meta"><span>{course.duration_mins?`${Math.round(course.duration_mins/60)} hours`:course.duration||'Self paced'}</span><strong>{course.price===0?'Free':`₦${Number(course.price).toLocaleString()}`}</strong></div><CoursePurchaseButton courseId={course.id} price={Number(course.price)||0}/><p className="el-course-note">Your rank is checked before enrollment. Paystack handles paid courses; enrollment follows verified payment confirmation.</p></article></main>}
