"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/#tracks", label: "Tracks" },
  { href: "/#mentors", label: "Mentors" },
  { href: "/#ranks", label: "Rank system" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/mentor", label: "Mentor AI" },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link className="brand" href="/" aria-label="ELITES home">
          <span className="brand-mark" aria-hidden="true">E</span>
          <span>
            <span className="brand-name">ELI<span>TES</span></span>
            <span className="brand-tag">Tech Academy</span>
          </span>
        </Link>

        <button
          className="mobile-toggle"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${open ? "is-open" : ""}`} id="nav-links" aria-label="Primary">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href) && !l.href.includes("#");
            return (
              <Link
                key={l.href}
                href={l.href}
                className="nav-link"
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Link className="nav-login" href="/dashboard">Log in</Link>
          <Link className="btn btn-primary btn-learner btn-sm" href="/#apply">Apply to ELITES</Link>
        </div>
      </div>
    </header>
  );
}
