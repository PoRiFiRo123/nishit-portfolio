'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [['Rides', '/#rides'], ['Route', '/#route'], ['Diagnostics', '/#diagnostics']];
const MODES = ['night', 'day', 'auto'] as const;

function ThemeIcon({ m }: { m: string }) {
  if (m === 'day') return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 1.5v2.5M10 16v2.5M1.5 10H4M16 10h2.5M4 4l1.8 1.8M14.2 14.2 16 16M4 16l1.8-1.8M14.2 5.8 16 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  if (m === 'night') return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" /></svg>;
}

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<string>('night');
  const [clock, setClock] = useState('');
  useEffect(() => { setMode(document.documentElement.dataset.themeMode || 'night'); }, []);
  useEffect(() => {
    const f = () => setClock(new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
    f(); const id = setInterval(f, 15000); return () => clearInterval(id);
  }, []);
  useEffect(() => setOpen(false), [path]);
  const cycle = () => {
    const next = MODES[(MODES.indexOf(mode as any) + 1) % MODES.length];
    setMode(next);
    const t = next === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night') : next;
    document.documentElement.dataset.theme = t; document.documentElement.dataset.themeMode = next;
    try { localStorage.setItem('nrk-theme', next); } catch { /* private mode */ }
  };
  const label = mode === 'auto' ? 'Display: auto' : mode === 'day' ? 'Display: day' : 'Display: night';
  return (
    <header className={`nav ${open ? 'nav--open' : ''}`}>
      <div className="nav__in">
        <Link href="/" className="nav__logo" aria-label="Nishit Kirani, home"><span className="nav__mark" aria-hidden="true">NK</span><span>Nishit Kirani</span></Link>
        <span className="nav__clock readout tnum" aria-label={`Bengaluru time ${clock}`}>{clock}<small>BLR</small></span>
        <nav className="nav__links" aria-label="Main">{LINKS.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
        <button type="button" className="nav__theme" onClick={cycle} aria-label={`${label}. Change display mode`} title={label}><ThemeIcon m={mode} /><span>{mode}</span></button>
        <a className="btn btn--go nav__cta" href="/#pair">Pair with me</a>
        <button className="nav__menu" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}><span /><span /></button>
      </div>
      <div className="nav__sheet" hidden={!open}>
        {LINKS.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}
        <a href="/#pair" onClick={() => setOpen(false)}>Pair with me</a>
      </div>
      <style>{`
        .nav { position: fixed; inset: 0 0 auto; z-index: 50; height: var(--nav-h); }
        .nav::before { content: ""; position: absolute; inset: 0; background: var(--bg); border-bottom: 1px solid var(--line); transition: background-color 600ms ease; }
        .nav__in { position: relative; height: 100%; width: min(100% - 2 * var(--gut), var(--max)); margin-inline: auto; display: flex; align-items: center; gap: 24px; }
        .nav__logo { display: flex; align-items: center; gap: 10px; text-decoration: none; font: 700 19px/1 var(--font-sans); font-stretch: 80%; }
        .nav__mark { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 7px; background: var(--mode); color: #021018; font: 800 13px/1 var(--font-sans); font-stretch: 70%; letter-spacing: 0.04em; transition: background-color 500ms ease; }
        .nav__clock { font-size: 20px; color: var(--fg-2); display: flex; gap: 6px; align-items: baseline; }
        .nav__clock small { font: 600 10px var(--font-sans); letter-spacing: 0.12em; color: var(--fg-3); }
        .nav__links { display: flex; gap: 26px; margin-left: auto; }
        .nav__links a { text-decoration: none; font-weight: 600; font-size: 15px; font-stretch: 90%; color: var(--fg-2); transition: color 200ms ease; }
        .nav__links a:hover { color: var(--fg); }
        .nav__theme { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px; border-radius: 8px; border: 0; background: var(--glass-2); box-shadow: inset 0 0 0 1px var(--line); cursor: pointer; font: 600 13px var(--font-sans); letter-spacing: 0.08em; text-transform: uppercase; color: var(--fg-2); transition: transform 140ms var(--ease-out); }
        .nav__theme:active { transform: scale(0.96); }
        .nav__theme svg { width: 18px; height: 18px; }
        .nav__cta { --h: 40px; padding: 0 18px; font-size: 15px; }
        .nav__menu { display: none; width: 44px; height: 44px; border: 0; background: transparent; cursor: pointer; position: relative; color: var(--fg); }
        .nav__menu span { position: absolute; left: 12px; right: 12px; height: 2px; background: currentColor; transition: transform 220ms var(--ease-out); }
        .nav__menu span:first-child { top: 17px } .nav__menu span:last-child { top: 25px }
        .nav--open .nav__menu span:first-child { transform: translateY(4px) rotate(45deg) } .nav--open .nav__menu span:last-child { transform: translateY(-4px) rotate(-45deg) }
        .nav__sheet { position: absolute; top: var(--nav-h); left: 0; right: 0; background: var(--bg); border-bottom: 1px solid var(--line); padding: 8px var(--gut) 24px; display: grid; }
        .nav__sheet[hidden] { display: none; }
        .nav__sheet a { padding: 14px 0; font: 700 34px/1 var(--font-sans); font-stretch: 62%; text-decoration: none; border-bottom: 1px solid var(--line); }
        @media (max-width: 900px) { .nav__links, .nav__cta, .nav__clock { display: none; } .nav__menu { display: block; } .nav__theme { margin-left: auto; } .nav__theme span { display: none; } }
      `}</style>
    </header>
  );
}
