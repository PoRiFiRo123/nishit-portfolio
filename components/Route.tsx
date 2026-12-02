'use client';
// Career as a route. On a desktop the section pins and you ride the road sideways: the bike follows the
// road, each stop lights as you pass it and the trip meter counts the stops. On a phone it is a vertical route.
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAREER } from '../lib/data';
gsap.registerPlugin(ScrollTrigger);

const VW = 2400, VH = 520;
const ROAD = 'M40 330 C 260 330, 330 150, 560 170 S 860 400, 1080 360 S 1380 120, 1620 160 S 1960 420, 2180 300 S 2340 220, 2380 230';

export default function Route() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const bike = useRef<SVGGElement>(null);
  const [stop, setStop] = useState(0);
  const [pts, setPts] = useState<[number, number][]>([]);

  useEffect(() => {
    const p = path.current!, len = p.getTotalLength();
    const at = CAREER.map((_, i) => 0.06 + (i / (CAREER.length - 1)) * 0.88);
    setPts(at.map((f) => { const q = p.getPointAtLength(f * len); return [q.x, q.y]; }));
    lit.current!.style.strokeDasharray = `${len}`;
    const place = (f: number) => {
      const q = p.getPointAtLength(f * len), q2 = p.getPointAtLength(Math.min(len, f * len + 2));
      const ang = (Math.atan2(q2.y - q.y, q2.x - q.x) * 180) / Math.PI;
      bike.current!.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${ang})`);
      lit.current!.style.strokeDashoffset = `${len * (1 - f)}`;
      let s = 0; at.forEach((a, i) => { if (f >= a - 0.01) s = i; }); setStop(s);
    };
    place(0.06);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { place(0.94); return; }
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - innerWidth;
      gsap.to(t, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${dist() + innerHeight * 0.3}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, onUpdate: (st) => place(0.06 + st.progress * 0.88) } });
    });
    return () => mm.revert();
  }, []);

  const c = CAREER[stop];
  return (
    <div className="route-pin">
      <section className="route" id="route" ref={root} aria-labelledby="route-h">
        <div className="route__top wrap">
          <div className="route__head">
            <h2 id="route-h" className="display h2">The route so far.</h2>
            <p className="lede">Where I studied and worked, oldest first. Scroll to ride it.</p>
          </div>
          <div className="route__trip" aria-hidden="true">
            <span className="label">Trip A</span>
            <span className="readout tnum route__odo">{String(stop + 1).padStart(2, '0')}<small>/ {String(CAREER.length).padStart(2, '0')} stops</small></span>
            <span className="route__now">{c.when || 'On the way'}</span>
          </div>
        </div>
        <div className="route__track" ref={track}>
          <svg className="route__svg" viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
            <path d={ROAD} className="road road--base" ref={path} />
            <path d={ROAD} className="road road--edge" />
            <path d={ROAD} className="road road--lit" ref={lit} />
            {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i <= stop ? 11 : 8} className={`stopdot ${i <= stop ? 'on' : ''}`} />)}
            <g ref={bike} className="bike"><circle r="16" className="bike__halo" /><path d="M-10 -9 L12 0 L-10 9 L-5 0 Z" className="bike__arrow" /></g>
          </svg>
          <ol className="route__stops">
            {CAREER.map((s, i) => (
              <li key={s.rev} className={`stop ${i <= stop ? 'is-on' : ''} ${i % 2 ? 'stop--low' : ''}`} style={pts[i] ? { left: `${(pts[i][0] / VW) * 100}%`, ['--y' as any]: `${(pts[i][1] / VH) * 100}%` } : undefined}>
                <span className="stop__when readout">{s.when || `Stop ${i + 1}`}</span>
                <h3 className="stop__role">{s.role}{s.pending && <span className="stop__pend">{s.pending}</span>}</h3>
                <p className="stop__org">{s.org}</p>
                <p className="stop__what">{s.what}</p>
              </li>
            ))}
          </ol>
        </div>
        <style>{`
          .route { position: relative; min-height: 100svh; padding: calc(var(--nav-h) + 40px) 0 40px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
          .route__top { width: min(100% - 2 * var(--gut), var(--max)); display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; }
          .route__head { display: grid; gap: 16px; }
          .route__trip { display: grid; gap: 6px; justify-items: end; padding: 14px 18px; border-radius: 14px; background: var(--glass); box-shadow: 0 0 0 1px var(--line); min-width: 220px; }
          .route__odo { font-size: 64px; line-height: 0.9; color: var(--mode-ink); display: flex; align-items: baseline; gap: 8px; }
          .route__odo small { font: 600 13px var(--font-sans); letter-spacing: 0.1em; color: var(--fg-3); }
          .route__now { font: 600 14px var(--font-sans); letter-spacing: 0.06em; color: var(--fg-2); }
          .route__track { position: relative; flex: none; width: 300vw; max-width: 4200px; height: min(62vh, 560px); align-self: flex-start; }
          .route__svg { position: absolute; inset: 0; width: 100%; height: 100%; }
          .road { fill: none; stroke-linecap: round; }
          .road--base { stroke: var(--glass-2); stroke-width: 46; }
          .road--edge { stroke: var(--line); stroke-width: 2; stroke-dasharray: 26 22; }
          .road--lit { stroke: var(--mode); stroke-width: 5; filter: drop-shadow(0 0 6px color-mix(in oklab, var(--mode) 70%, transparent)); }
          .stopdot { fill: var(--bg); stroke: var(--fg-3); stroke-width: 4; transition: r 300ms var(--ease-out), stroke 300ms ease; }
          .stopdot.on { stroke: var(--mode); fill: var(--mode); }
          .bike__halo { fill: color-mix(in oklab, var(--mode) 25%, transparent); }
          .bike__arrow { fill: var(--fg); }
          .route__stops { list-style: none; margin: 0; padding: 0; position: absolute; inset: 0; }
          .stop { position: absolute; top: calc(var(--y) - 52px); width: 300px; transform: translate(-50%, -100%); display: grid; gap: 6px; padding: 16px 18px; border-radius: 14px; background: var(--glass); box-shadow: 0 0 0 1px var(--line); transition: box-shadow 400ms ease; }
          .stop:not(.is-on) > * { opacity: 0.5; transition: opacity 400ms ease; }
          .stop--low { top: calc(var(--y) + 84px); transform: translate(-50%, 0); }
          .stop.is-on { opacity: 1; box-shadow: 0 0 0 1.5px var(--mode); }
          .stop__when { font-size: 22px; line-height: 1; color: var(--mode-ink); }
          .stop__role { margin: 0; font: 700 22px/1.1 var(--font-sans); font-stretch: 78%; display: grid; gap: 6px; }
          .stop__pend { justify-self: start; font: 600 11px var(--font-sans); letter-spacing: 0.1em; text-transform: uppercase; padding: 4px 8px; border-radius: 5px; background: var(--amber); color: #1a1000; }
          .stop__org { margin: 0; color: var(--fg-2); font-size: 15px; }
          .stop__what { margin: 0; color: var(--fg-3); font-size: 14px; line-height: 1.45; }
          @media (max-width: 899px) {
            .route { min-height: 0; padding: clamp(96px, 12vw, 140px) 0; }
            .route__top { flex-direction: column; align-items: flex-start; }
            .route__trip { display: none; }
            .route__track { width: auto; height: auto; max-width: none; margin: 40px var(--gut) 0; }
            .route__svg { display: none; }
            .route__stops { position: static; display: grid; gap: 16px; border-left: 4px solid var(--mode); padding-left: 20px; }
            .stop, .stop--low { position: static; width: auto; transform: none; opacity: 1; }
          }
        `}</style>
      </section>
    </div>
  );
}
