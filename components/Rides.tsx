'use client';
// Rides: every project as a card that parks under the next one as you scroll (the cards stack and dim).
// The ride-mode switch filters them and recolours the site.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MODES, PROJECTS, type ModeId, type Project } from '../lib/data';
import { setMode, useMode } from './mode';
import Arrow from './Arrow';

gsap.registerPlugin(ScrollTrigger);

function Visual({ p }: { p: Project }) {
  const s = p.shots;
  if (s.kind === 'phones')
    return (
      <div className="rv rv--phones">
        <img src="/shots/paisa-ios-home-dark.webp" alt="Paisa Pulse on iPhone, home screen" loading="lazy" />
        <img src="/shots/paisa-android-activity-light.webp" alt="Paisa Pulse on Android, activity screen" loading="lazy" />
      </div>
    );
  if (s.kind === 'browser') {
    const v = s.views[s.views.length > 1 ? 1 : 0];
    return (
      <div className="rv rv--browser">
        <div className="rv__win"><div className="rv__bar"><i /><i /><i /><span className="mono">{s.url}</span></div><img src={v.src} alt={v.alt} loading="lazy" /></div>
      </div>
    );
  }
  if (s.kind === 'terminal')
    return (
      <div className="rv rv--term" role="img" aria-label="Terminal starting the F1 predictor dashboard">
        {s.lines.map((l, i) => <div key={i} className={l.startsWith('$') ? 'cmd' : l.startsWith('●') ? 'ok' : ''}>{l || ' '}</div>)}
      </div>
    );
  return (
    <div className="rv rv--map" role="img" aria-label="Map of the home lab: a Raspberry Pi linked to the photo frame, media server, TV, bike and cloud server">
      <svg viewBox="0 0 400 260" aria-hidden="true">
        <path d="M30 210 C 90 180, 110 90, 190 120 S 300 210, 370 60" className="rv__road" />
        <path d="M30 210 C 90 180, 110 90, 190 120 S 300 210, 370 60" className="rv__road rv__road--lit" />
        {[[30, 210, 'Pi frame'], [120, 125, 'Media'], [190, 120, 'Pi 4'], [265, 172, 'TV'], [330, 140, 'Bike'], [370, 60, 'Cloud']].map(([x, y, t]) => (
          <g key={t as string}><circle cx={x as number} cy={y as number} r="7" className="rv__pin" /><text x={x as number} y={(y as number) - 16} textAnchor="middle" className="rv__t">{t}</text></g>
        ))}
      </svg>
    </div>
  );
}

export default function Rides() {
  const mode = useMode();
  const [filter, setFilter] = useState<'all' | ModeId>('all');
  const list = useMemo(() => PROJECTS.filter((p) => filter === 'all' || p.mode === filter), [filter]);
  const stack = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.ride', stack.current);
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.fromTo(c, { '--park': 0 }, { '--park': 1, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true } });
      });
    });
    mm.add('(max-width: 899px)', () => {
      gsap.utils.toArray<HTMLElement>('.ride', stack.current).forEach((c) => {
        gsap.fromTo(c, { y: 40, opacity: 0.4 }, { y: 0, opacity: 1, ease: 'expo.out', duration: 0.9, scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [filter]);

  const pick = (f: 'all' | ModeId) => { setFilter(f); if (f !== 'all') setMode(f); };

  return (
    <section className="section rides" id="rides" aria-labelledby="rides-h">
      <div className="wrap">
        <div className="rides__head">
          <h2 id="rides-h" className="display h2">Rides so far.</h2>
          <p className="lede">Every project is a ride with its own trip log: real screens, how it works and the code. The four ride modes sort them.</p>
          <div className="rides__filter" role="group" aria-label="Filter rides by mode">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => pick('all')}>All <span className="tnum">{PROJECTS.length}</span></button>
            {MODES.map((m) => {
              const n = PROJECTS.filter((p) => p.mode === m.id).length;
              return <button key={m.id} type="button" aria-pressed={filter === m.id} onClick={() => pick(m.id)} style={{ ['--c' as any]: m.color }}>{m.name}<span className="rides__what">{m.what}</span><span className="tnum">{n}</span></button>;
            })}
          </div>
        </div>
        <ol className="rides__stack" ref={stack} key={filter}>
          {list.map((p, i) => {
            const m = MODES.find((x) => x.id === p.mode)!;
            return (
              <li key={p.slug} className="ride" style={{ ['--c' as any]: m.color, ['--i' as any]: i }}>
                <Link href={`/projects/${p.slug}/`} className="ride__card">
                  <div className="ride__text">
                    <span className="ride__meta"><span className="pill" style={{ ['--mode' as any]: m.color, ['--mode-ink' as any]: 'var(--rc)' }}>{m.name}</span><span className="readout ride__no tnum">{String(PROJECTS.indexOf(p) + 1).padStart(2, '0')}</span></span>
                    <h3 className="display ride__name">{p.name}</h3>
                    <p className="ride__fam">{p.family}</p>
                    <p className="ride__one">{p.oneLiner}</p>
                    <span className="link-arrow ride__go" style={{ color: 'var(--rc)' }}>Open the trip log <Arrow /></span>
                  </div>
                  <div className="ride__vis"><Visual p={p} /></div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      <style>{`
        .rides { --rc: var(--c); }
        .rides__head { display: grid; gap: 22px; margin-bottom: 64px; }
        .rides__filter { display: flex; flex-wrap: wrap; gap: 8px; }
        .rides__filter button { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border: 0; border-radius: 10px; cursor: pointer; background: var(--glass); box-shadow: inset 0 0 0 1px var(--line); font: 700 15px var(--font-sans); font-stretch: 85%; letter-spacing: 0.06em; text-transform: uppercase; color: var(--fg); transition: box-shadow 200ms ease, background-color 200ms ease, transform 140ms var(--ease-out); }
        .rides__filter button:active { transform: scale(0.97); }
        .rides__filter button .tnum { font-weight: 600; color: var(--fg-3); }
        .rides__what { font-weight: 500; text-transform: none; letter-spacing: 0; color: var(--fg-3); font-size: 13px; }
        .rides__filter button[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--c, var(--fg)); background: color-mix(in oklab, var(--c, var(--fg)) 12%, var(--glass)); }
        .rides__stack { list-style: none; margin: 0; padding: 0; display: grid; gap: 28px; }
        .ride { --park: 0; position: sticky; top: calc(var(--nav-h) + 20px + var(--i) * 12px); }
        [data-theme="day"] .ride { --rc: color-mix(in oklab, var(--c) 62%, #000); }
        .ride { --rc: var(--c); }
        .ride__card { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(20px, 3vw, 48px); min-height: min(68vh, 560px); padding: clamp(24px, 3vw, 40px); border-radius: 22px; background: var(--glass); box-shadow: 0 0 0 1px var(--line), 0 -24px 50px -30px rgb(0 0 0 / 0.6); text-decoration: none; color: inherit; transform: scale(calc(1 - var(--park) * 0.06)); transform-origin: 50% 0; position: relative; overflow: hidden; transition: box-shadow 260ms ease; }
        .ride__card::after { content: ""; position: absolute; inset: 0; background: var(--bg); opacity: calc(var(--park) * 0.55); pointer-events: none; }
        @media (hover: hover) and (pointer: fine) { .ride__card:hover { box-shadow: 0 0 0 1.5px var(--c), 0 -24px 50px -30px rgb(0 0 0 / 0.6); } .ride__card:hover .rv img { transform: scale(1.03); } }
        .ride__text { display: grid; gap: 14px; align-content: start; }
        .ride__meta { display: flex; align-items: center; justify-content: space-between; }
        .ride__no { font-size: 40px; color: var(--fg-3); line-height: 1; }
        .ride__name { font-size: clamp(48px, 5.6vw, 88px); margin-top: 12px; }
        .ride__fam { margin: 0; font: 700 15px var(--font-sans); font-stretch: 85%; letter-spacing: 0.08em; text-transform: uppercase; color: var(--rc); }
        .ride__one { margin: 0; font-size: 19px; color: var(--fg-2); max-width: 34ch; }
        .ride__go { margin-top: auto; align-self: end; }
        .ride__vis { position: relative; border-radius: 14px; overflow: hidden; background: radial-gradient(90% 80% at 50% 0%, color-mix(in oklab, var(--c) 30%, var(--glass-2)), var(--glass-2) 70%); min-height: 300px; }
        .rv { position: absolute; inset: 0; }
        .rv img { transition: transform 600ms var(--ease-out); }
        .rv--phones { display: flex; justify-content: center; gap: 22px; padding-top: 28px; }
        .rv--phones img { width: 36%; height: max-content; border-radius: 26px; border: 6px solid #050607; box-shadow: 0 24px 50px -24px #000; }
        .rv--phones img:last-child { margin-top: 56px; }
        .rv--browser { padding: 28px 0 0 28px; }
        .rv__win { height: 100%; border-radius: 10px 0 0 0; overflow: hidden; background: #fff; box-shadow: 0 24px 50px -24px #000; }
        .rv__bar { height: 30px; display: flex; gap: 6px; align-items: center; padding: 0 12px; background: #eceeef; font-size: 11px; color: #5b6268; }
        .rv__bar i { width: 9px; height: 9px; border-radius: 50%; background: #c9cdd0; } .rv__bar span { margin-left: 8px; }
        .rv--browser img { width: 100%; height: calc(100% - 30px); object-fit: cover; object-position: top left; }
        .rv--term { padding: 28px; background: #06080a; color: #cdd6dc; font: 400 14px/1.8 var(--font-mono); }
        .rv--term .cmd { color: #fff; } .rv--term .ok { color: var(--c); }
        .rv--map svg { width: 100%; height: 100%; }
        .rv__road { fill: none; stroke: var(--line); stroke-width: 10; stroke-linecap: round; }
        .rv__road--lit { stroke: var(--c); stroke-width: 3; stroke-dasharray: 8 10; animation: road 1.2s linear infinite; }
        @keyframes road { to { stroke-dashoffset: -18; } }
        .rv__pin { fill: var(--glass); stroke: var(--c); stroke-width: 3; }
        .rv__t { fill: var(--fg-2); font: 600 13px var(--font-sans); letter-spacing: 0.04em; }
        @media (max-width: 899px) {
          .ride { position: static; }
          .ride__card { grid-template-columns: minmax(0, 1fr); min-height: 0; transform: none; }
          .ride__card::after { display: none; }
          .ride__vis { min-height: 280px; order: -1; }
          .rv--phones img { width: 34%; }
        }
      `}</style>
    </section>
  );
}
