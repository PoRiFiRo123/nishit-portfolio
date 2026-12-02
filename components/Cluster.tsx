'use client';
// The hero is the bike's TFT. On load it runs the ignition sweep. After that the cursor is the throttle:
// move right to rev, the speed follows, it shifts up at the redline with a shift light, and the glass tilts
// and catches the light under the pointer. On touch screens it idles with a gentle rev.
import { useEffect, useRef, useState } from 'react';
import Arrow from './Arrow';
import { MODES, PROJECTS, type ModeId } from '../lib/data';
import { setMode, useMode } from './mode';

const SEG = 46, A0 = 210, A1 = -30; // degrees, clockwise sweep from lower left to lower right
const CX = 260, CY = 250, R = 205;
const polar = (a: number, r: number) => [CX + r * Math.cos((a * Math.PI) / 180), CY - r * Math.sin((a * Math.PI) / 180)];

function Tach() {
  const segs = [];
  for (let i = 0; i < SEG; i++) {
    const a = A0 - ((A0 - A1) * (i + 0.5)) / SEG;
    const [x1, y1] = polar(a, R - 34), [x2, y2] = polar(a, R);
    const zone = i / SEG > 0.88 ? 'red' : i / SEG > 0.74 ? 'amb' : 'go';
    segs.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={`seg seg--${zone}`} data-i={i} />);
  }
  const nums = [];
  for (let n = 0; n <= 12; n += 2) {
    const a = A0 - ((A0 - A1) * n) / 12;
    const [x, y] = polar(a, R - 58);
    nums.push(<text key={n} x={x} y={y + 7} textAnchor="middle" className={`tick ${n >= 11 ? 'tick--red' : ''}`}>{n}</text>);
  }
  return <g>{segs}{nums}<text x={CX} y={CY + 118} textAnchor="middle" className="tick tick--u">×1000 r/min</text></g>;
}

export default function Cluster() {
  const mode = useMode();
  const panel = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const spd = useRef<HTMLSpanElement>(null);
  const gearEl = useRef<HTMLSpanElement>(null);
  const [lit, setLit] = useState<'none' | 'left' | 'right'>('none');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = panel.current!, s = svg.current!;
    const segs = [...s.querySelectorAll<SVGLineElement>('.seg')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let isReady = false, rpm = 0, target = 0.08, speed = 0, gear = 0, raf = 0, hover = false, tx = 0, ty = 0, cx = 0, cy = 0, shiftT = 0;
    const t0 = performance.now();
    const draw = (r: number) => {
      const n = Math.round(r * SEG);
      for (let i = 0; i < SEG; i++) segs[i].classList.toggle('on', i < n);
      p.classList.toggle('shift', r > 0.9);
    };
    const loop = (t: number) => {
      const el = t - t0;
      if (!reduce && el < 1500) {
        // ignition sweep: up to the redline and back
        const k = el / 1500;
        rpm = k < 0.5 ? (1 - Math.pow(1 - k * 2, 3)) : 1 - (1 - 0.08) * (1 - Math.pow(1 - (k - 0.5) * 2, 3));
        draw(rpm);
        raf = requestAnimationFrame(loop); return;
      }
      if (!isReady) { isReady = true; setReady(true); }
      if (!hover) target = fine ? 0.08 + Math.sin(t / 700) * 0.01 : 0.18 + (Math.sin(t / 1300) + 1) * 0.22;
      rpm += (target - rpm) * 0.08;
      // a simple gearbox: speed climbs with rpm, shifts up at the redline, drops a gear when it falls
      const top = [0, 30, 55, 80, 105, 130, 160][Math.max(1, gear)];
      speed += ((hover || !fine ? top * rpm : 0) - speed) * 0.05;
      if (rpm > 0.93 && gear < 6 && t - shiftT > 600) { gear++; shiftT = t; rpm = 0.62; }
      if (rpm < 0.3 && gear > 1 && t - shiftT > 600) { gear--; shiftT = t; rpm = 0.6; }
      if (!hover && fine && speed < 2) gear = 0;
      if ((hover || !fine) && gear === 0) gear = 1;
      draw(rpm);
      if (spd.current) spd.current.textContent = String(Math.round(speed)).padStart(3, '0');
      if (gearEl.current) gearEl.current.textContent = gear === 0 ? 'N' : String(gear);
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      p.style.transform = `rotateX(${(-cy * 4).toFixed(2)}deg) rotateY(${(cx * 5).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = p.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      hover = true; target = Math.max(0.1, Math.min(1, x * 1.15));
      tx = (x - 0.5) * 2; ty = (y - 0.5) * 2;
      p.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`); p.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      setLit(x < 0.12 ? 'left' : x > 0.88 ? 'right' : 'none');
    };
    const leave = () => { hover = false; tx = ty = 0; setLit('none'); };
    if (fine && !reduce) { p.addEventListener('pointermove', move); p.addEventListener('pointerleave', leave); }
    if (reduce) { draw(0.08); setReady(true); cancelAnimationFrame(raf); }
    return () => { cancelAnimationFrame(raf); p.removeEventListener('pointermove', move); p.removeEventListener('pointerleave', leave); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const m = MODES.find((x) => x.id === mode)!;
  return (
    <section className="hero" id="top-ride" aria-labelledby="hero-h">
      <div className="hero__stage">
        <div className={`tft ${ready ? 'is-ready' : ''}`} ref={panel}>
          <div className="tft__glare" aria-hidden="true" />
          <div className="tft__bar" aria-hidden="true">
            <span className={`tt tt--l ${lit === 'left' ? 'on' : ''}`}><svg viewBox="0 0 20 20"><path d="M9 4 3 10l6 6v-4h8V8H9z" /></svg></span>
            <span className="tt tt--beam"><svg viewBox="0 0 24 20"><path d="M10 3c-4 0-7 3-7 7s3 7 7 7z" /><path d="M13 5h8M13 10h8M13 15h8" strokeWidth="2" stroke="currentColor" /></svg></span>
            <span className="pill">{m.name}</span>
            <span className="tft__bt"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8-4 3V3l4 3-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>Connected</span>
            <span className={`tt tt--r ${lit === 'right' ? 'on' : ''}`}><svg viewBox="0 0 20 20"><path d="m11 4 6 6-6 6v-4H3V8h8z" /></svg></span>
          </div>
          <div className="tft__grid">
            <div className="tft__gauge" aria-hidden="true">
              <svg ref={svg} viewBox="0 0 520 400" className="tach"><Tach /></svg>
              <div className="tft__read">
                <span className="tft__spd readout tnum"><span ref={spd}>000</span><small>km/h</small></span>
                <span className="tft__gear"><small className="label">Gear</small><span className="readout" ref={gearEl}>N</span></span>
              </div>
            </div>
            <div className="tft__welcome">
              <h1 id="hero-h" className="display tft__name"><span>Nishit</span> <span>Kirani</span></h1>
              <p className="tft__lede">Software developer in Bengaluru. I build phone apps, web tools, AI models and things for my bike, then ship them to GitHub. Move your cursor across the dash to ride.</p>
              <div className="tft__acts">
                <a className="btn btn--go" href="#pair">Pair with me<Arrow /></a>
                <a className="btn btn--line" href="#rides">See {PROJECTS.length} rides</a>
              </div>
              <dl className="tft__trip">
                <div><dt className="label">Now</dt><dd className="readout">Boomi</dd></div>
                <div><dt className="label">Rides</dt><dd className="readout tnum">{PROJECTS.length}</dd></div>
                <div><dt className="label">Base</dt><dd className="readout">BLR</dd></div>
              </dl>
            </div>
          </div>
          <div className="tft__modes" role="group" aria-label="Ride mode: changes the colour of the whole site">
            {MODES.map((x) => (
              <button key={x.id} type="button" aria-pressed={mode === x.id} onClick={() => setMode(x.id as ModeId)} style={{ ['--c' as any]: x.color }}>
                <span className="tft__mname">{x.name}</span><span className="tft__mwhat">{x.what}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        .hero { padding: calc(var(--nav-h) + clamp(20px, 3.5vh, 48px)) 0 clamp(40px, 7vh, 80px); position: relative; overflow: hidden; }
        .hero::before { content: ""; position: absolute; inset: 0; background: radial-gradient(60% 55% at 50% 45%, color-mix(in oklab, var(--mode) 18%, transparent), transparent 70%); transition: background 600ms ease; pointer-events: none; }
        .hero__stage { width: min(100% - 2 * var(--gut), 1360px); margin-inline: auto; perspective: 1600px; }
        .tft { --gx: 30%; --gy: 20%; position: relative; border-radius: 28px; padding: 18px clamp(18px, 2.4vw, 32px) 20px; background: linear-gradient(180deg, var(--glass-2), var(--glass)); box-shadow: 0 0 0 1px var(--line), 0 0 0 10px color-mix(in oklab, var(--bg) 60%, #000), 0 0 0 11px var(--line), 0 50px 90px -40px rgb(0 0 0 / 0.8); transform-style: preserve-3d; will-change: transform; overflow: hidden; }
        [data-theme="day"] .tft { box-shadow: 0 0 0 1px var(--line), 0 0 0 10px #1a1f23, 0 0 0 11px #2a3036, 0 50px 90px -50px rgb(0 0 0 / 0.5); }
        .tft__glare { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(40% 50% at var(--gx) var(--gy), rgb(255 255 255 / 0.07), transparent 70%); }
        [data-theme="day"] .tft__glare { background: radial-gradient(40% 50% at var(--gx) var(--gy), rgb(255 255 255 / 0.7), transparent 70%); }
        .tft.shift { box-shadow: 0 0 0 1px var(--red), 0 0 0 10px color-mix(in oklab, var(--bg) 60%, #000), 0 0 0 11px var(--red), 0 0 60px -10px var(--red), 0 50px 90px -40px rgb(0 0 0 / 0.8); }
        .tft__bar { position: relative; display: flex; align-items: center; gap: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
        .tt { width: 26px; height: 26px; color: var(--fg-3); opacity: 0.35; }
        .tt svg { width: 100%; height: 100%; fill: currentColor; }
        .tt.on { color: #39e06d; opacity: 1; animation: blink 0.8s steps(2) infinite; }
        @keyframes blink { 50% { opacity: 0.15; } }
        .tt--r { margin-left: auto; } .tt--beam { color: #4c8dff; opacity: 0.9; width: 28px; }
        .tft__bt { display: inline-flex; align-items: center; gap: 6px; font: 600 12px var(--font-sans); letter-spacing: 0.1em; text-transform: uppercase; color: var(--fg-3); }
        .tft__bt svg { width: 16px; height: 16px; color: #4c8dff; }
        .tft__grid { position: relative; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(16px, 3vw, 48px); align-items: center; padding-top: 12px; }
        .tft__gauge { position: relative; }
        .tach { width: 100%; height: auto; display: block; }
        .seg { stroke: var(--line); stroke-width: 9; stroke-linecap: round; transition: stroke 60ms linear; }
        .seg.on.seg--go { stroke: var(--mode); } .seg.on.seg--amb { stroke: var(--amber); } .seg.on.seg--red { stroke: var(--red); }
        .tick { fill: var(--fg-2); font: 600 26px var(--font-sans); font-stretch: 62%; }
        .tick--red { fill: var(--red); } .tick--u { font-size: 16px; fill: var(--fg-3); letter-spacing: 0.08em; }
        .tft__read { position: absolute; left: 0; right: 0; top: 36%; display: flex; justify-content: center; align-items: flex-end; gap: 22px; }
        .tft__spd { display: grid; justify-items: center; font-size: clamp(64px, 8vw, 124px); line-height: 0.85; }
        .tft__spd small { font: 600 13px var(--font-sans); letter-spacing: 0.14em; color: var(--fg-3); margin-top: 6px; }
        .tft__gear { display: grid; justify-items: center; gap: 6px; padding: 8px 12px; border-radius: 10px; box-shadow: inset 0 0 0 1.5px var(--line); }
        .tft__gear .readout { font-size: clamp(36px, 4vw, 56px); line-height: 0.9; color: var(--mode-ink); }
        .tft__welcome { display: grid; gap: 18px; align-content: center; }
        .tft__hi { margin: 0; }
        .tft__name { font-size: clamp(64px, 9.4vw, 156px); line-height: 0.84; }
        .tft__name span { display: inline-block; }
        .js-motion .tft__name span { opacity: 0; transform: translateY(30px); }
        .js-motion .tft.is-ready .tft__name span { opacity: 1; transform: none; transition: opacity 700ms var(--ease-out), transform 900ms var(--ease-out); }
        .js-motion .tft.is-ready .tft__name span:nth-child(2) { transition-delay: 90ms; color: var(--mode-ink); }
        .tft__name span:nth-child(2) { color: var(--mode-ink); }
        .tft__lede { margin: 0; color: var(--fg-2); font-size: clamp(17px, 1.3vw, 20px); max-width: 46ch; }
        .tft__acts { display: flex; flex-wrap: wrap; gap: 12px; }
        .tft__trip { display: flex; gap: 32px; margin: 6px 0 0; padding-top: 16px; border-top: 1px solid var(--line); }
        .tft__trip div { display: grid; gap: 6px; } .tft__trip dd { margin: 0; font-size: 30px; line-height: 1; }
        .tft__modes { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line); }
        .tft__modes button { display: grid; gap: 2px; justify-items: start; padding: 10px 14px; border-radius: 10px; border: 0; background: transparent; cursor: pointer; text-align: left; box-shadow: inset 0 0 0 1px var(--line); transition: box-shadow 200ms ease, background-color 200ms ease, transform 140ms var(--ease-out); }
        .tft__modes button:active { transform: scale(0.98); }
        .tft__modes button[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--c); background: color-mix(in oklab, var(--c) 12%, transparent); }
        .tft__mname { font: 700 18px/1 var(--font-sans); font-stretch: 75%; letter-spacing: 0.08em; text-transform: uppercase; color: var(--c); }
        [data-theme="day"] .tft__mname { color: color-mix(in oklab, var(--c) 62%, #000); }
        .tft__mwhat { font-size: 13px; color: var(--fg-3); }
        @media (hover: hover) and (pointer: fine) { .tft__modes button:hover { box-shadow: inset 0 0 0 1.5px var(--c); } }
        @media (max-width: 980px) {
          .tft__grid { grid-template-columns: minmax(0, 1fr); }
          .tft__gauge { order: 2; max-width: 460px; margin: 0 auto; width: 100%; }
          .tft__modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 560px) { .tft { border-radius: 20px; } .tft__bt { display: none; } .tft__trip { gap: 20px; } .tft__trip dd { font-size: 24px; } }
      `}</style>
    </section>
  );
}
