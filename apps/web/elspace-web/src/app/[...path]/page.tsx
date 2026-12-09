import { notFound, redirect } from 'next/navigation';
import type React from 'react';
import GigForm from '../gig-form';
import MarketplaceData from '../marketplace-data';

const appNav = ['Dashboard','Gigs','Proposals','Contracts','Messages','Earnings','Profile','Settings'];
const categories = ['Development','Design','Writing','Marketing','AI','Data','DevOps','Consulting'];

export default async function RoutePage({params}:{params:Promise<{path:string[]}>}) {
  const {path}=await params;
  const route=path.join('/');
  if(route==='post-gig') redirect('/login');
  const title=path[path.length-1].replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const app=['client','freelancer','admin','support'].includes(path[0]);
  if(app) return <main className="shell" data-arm="elspace"><header className="topbar"><a className="brand" href="/">EL <b>SPACE</b></a><a href="/login">Sign out</a></header><div className="dashboard"><nav className="sidebar">{appNav.map(x=><a href={`/${path[0]}/${x.toLowerCase()}`} key={x}>{x}</a>)}</nav><section className="dash-main"><p className="muted">EL SPACE workspace</p><h1>{route==='client/gigs/new'?'Post a gig':title}</h1><p className="section-intro">{route==='client/gigs/new'?'A clear brief helps freelancers propose the right approach and timeline.':'Contracts, proposals and payments for your work.'}</p>{route==='client/gigs/new'?<GigForm/>:<MarketplaceData route={route}/>}</section></div></main>;

  let content:React.ReactNode;
  if(route==='talent'||route.startsWith('talent/')) content=<><h1>{route==='talent'?'Find your next collaborator':'Freelancer profile'}</h1><p className="section-intro">Browse approved freelancers and their skills.</p><MarketplaceData route={route}/></>;
  else if(route==='gigs') content=<><h1>Open freelance work</h1><p className="section-intro">Browse projects looking for skilled people.</p><MarketplaceData route="freelancer/gigs"/></>;
  else if(route==='how-it-works') content=<><h1>From a good brief to good work.</h1><div className="steps">{[['Post the outcome','Set your budget, skills and timeline.'],['Choose a proposal','Compare an approach and milestones.'],['Fund escrow','The agreed amount is held securely.'],['Review the work','Approve milestones to release payment.']].map(([a,b],i)=><article className="step" key={a}><b>0{i+1}</b><h2>{a}</h2><p className="muted">{b}</p></article>)}</div></>;
  else if(route==='pricing') content=<><h1>Simple fees. Clear milestones.</h1><div className="grid3">{[['Freelancer','10%','Platform fee on completed work'],['Client','5%','Service fee on funded contracts'],['Business','Custom','Volume plans and team controls']].map(([a,b,c])=><article className="service" key={a}><h2>{a}</h2><strong>{b}</strong><p>{c}</p><a className="button secondary" href="/register">Get started</a></article>)}</div></>;
  else if(route==='faq') content=<><h1>Frequently asked questions</h1>{['How does escrow work?','When do freelancers get paid?','Can I change the scope?','How are disputes handled?'].map(x=><details className="dash-block" key={x}><summary>{x}</summary><p className="muted">Funds are held against the agreed contract. Approval releases each milestone amount to the freelancer balance.</p></details>)}</>;
  else if(route==='categories') content=<><h1>Explore work by category</h1><div className="grid3">{categories.map(x=><a className="service" href="/gigs" key={x}><h2>{x}</h2><p>Browse active projects</p></a>)}</div></>;
  else content=<><h1>{title}</h1><p className="section-intro">Explore EL SPACE and connect with independent talent.</p><a className="button" href="/talent">Find talent</a></>;

  if(!['talent','gigs','categories','post-gig','how-it-works','pricing','faq'].includes(path[0])&&!route.startsWith('talent/')) notFound();
  return <main className="shell" data-arm="elspace"><header className="topbar"><a className="brand" href="/">EL <b>SPACE</b></a><nav className="navlinks"><a href="/talent">Find talent</a><a href="/gigs">Browse gigs</a><a href="/how-it-works">How it works</a><a href="/pricing">Pricing</a></nav><a className="button" href="/post-gig">Post a gig</a></header><section className="section">{content}</section><footer className="footer"><a href="/">EL SPACE</a> · <a href="/faq">FAQ</a> · <a href="/pricing">Pricing</a></footer></main>;
}
