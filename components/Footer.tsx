import Link from 'next/link';
import { PROJECTS, SITE } from '../lib/data';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__name display">Ride safe.<br /><span>Ship often.</span></div>
        <nav className="foot__col" aria-label="Rides"><h3 className="label">Rides</h3>{PROJECTS.map((p) => <Link key={p.slug} href={`/projects/${p.slug}/`}>{p.name}</Link>)}</nav>
        <nav className="foot__col" aria-label="Page"><h3 className="label">Dash</h3><a href="/#rides">Rides</a><a href="/#about">Rider</a><a href="/#route">Route</a><a href="/#diagnostics">Diagnostics</a><a href="/#pair">Pair with me</a></nav>
        <nav className="foot__col" aria-label="Elsewhere"><h3 className="label">Elsewhere</h3><a href={SITE.github} target="_blank" rel="noopener">GitHub</a><a href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a></nav>
      </div>
      <div className="wrap foot__legal"><span>© 2026 {SITE.fullName} · {SITE.city}</span><span>Not affiliated with TVS Motor Company. Just a rider.</span></div>
      <style>{`
        .foot { padding: 112px 0 110px; border-top: 1px solid var(--line); }
        .foot__grid { display: grid; grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)); gap: 40px; }
        .foot__name { font-size: clamp(56px, 7.5vw, 112px); }
        .foot__name span { color: var(--mode-ink); }
        .foot__col { display: grid; gap: 10px; align-content: start; }
        .foot__col h3 { margin: 0 0 6px; }
        .foot__col a { text-decoration: none; color: var(--fg-2); width: fit-content; transition: color 200ms ease; }
        .foot__col a:hover { color: var(--fg); }
        .foot__legal { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 80px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 13px; color: var(--fg-3); }
        @media (max-width: 860px) { .foot__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .foot__name { grid-column: 1 / -1; } }
      `}</style>
    </footer>
  );
}
