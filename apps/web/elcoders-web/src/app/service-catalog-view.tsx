'use client';

import { useMemo, useState } from 'react';
import { serviceCategories } from './service-catalog';

type Service = { name: string; description: string; price: string; shortestTime: string };
type Category = { categoryLabel: string; title: string; services: Service[] };

const categories = serviceCategories as Category[];

export default function ServiceCatalogView() {
  const [category, setCategory] = useState('All services');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => categories
    .filter(item => category === 'All services' || item.categoryLabel === category)
    .map(item => ({ ...item, services: item.services.filter(service =>
      `${service.name} ${service.description} ${item.categoryLabel}`.toLowerCase().includes(query.trim().toLowerCase())) }))
    .filter(item => item.services.length > 0), [category, query]);
  const count = filtered.reduce((total, item) => total + item.services.length, 0);

  return <div className="catalog">
    <div className="catalog-toolbar">
      <label className="catalog-search"><span aria-hidden="true">⌕</span><input aria-label="Search services" placeholder="Search 140 services" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <p className="muted"><strong>{count}</strong> services</p>
    </div>
    <div className="catalog-layout">
      <nav className="catalog-categories" aria-label="Service categories">
        <button className={category === 'All services' ? 'selected' : ''} onClick={() => setCategory('All services')}>All services <span>140</span></button>
        {categories.map(item => <button key={item.categoryLabel} className={category === item.categoryLabel ? 'selected' : ''} onClick={() => setCategory(item.categoryLabel)}>{item.categoryLabel}<span>{item.services.length}</span></button>)}
      </nav>
      <div className="catalog-results" aria-live="polite">
        {filtered.map(item => <section className="catalog-section" key={item.categoryLabel}>
          <div className="catalog-heading"><div><span className="eyebrow">{item.categoryLabel}</span><h2>{item.title.replace(/^\S+\s/, '')}</h2></div><span className="catalog-count">{item.services.length} services</span></div>
          <div className="catalog-grid">{item.services.map(service => <article className="catalog-card" key={service.name}>
            <div className="catalog-card-top"><span className="catalog-mark" aria-hidden="true">✳</span><span className="catalog-time">{service.shortestTime}</span></div>
            <h3>{service.name}</h3><p>{service.description}</p>
            <div className="catalog-card-bottom"><span><small>Starting at</small><strong>{service.price}</strong></span><a href={`/consultation?service=${encodeURIComponent(service.name)}`}>Get a quote <span aria-hidden="true">↗</span></a></div>
          </article>)}</div>
        </section>)}
        {!count && <div className="catalog-empty"><h2>No matching services</h2><p>Try a different search or choose another category.</p><button className="button secondary" onClick={() => { setQuery(''); setCategory('All services'); }}>Clear filters</button></div>}
      </div>
    </div>
  </div>;
}

export function ServiceDetail({ slug }: { slug: string }) {
  const service = categories.flatMap(item => item.services.map(entry => ({ ...entry, category: item.categoryLabel })))
    .find(entry => entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug);
  if (!service) return <div className="catalog-empty"><h1>Service not found</h1><a className="button" href="/services">Browse all services</a></div>;
  return <article className="service-detail"><a className="eyebrow" href="/services">← All services · {service.category}</a><h1>{service.name}</h1><p className="section-intro">{service.description}</p><div className="service-detail-facts"><div><small>Typical delivery</small><strong>{service.shortestTime}</strong></div><div><small>Starting at</small><strong>{service.price}</strong></div></div><a className="button" href={`/consultation?service=${encodeURIComponent(service.name)}`}>Request a quote</a></article>;
}
