'use client';
// A small live cluster that rides along: gear = the section you are in, speed = how fast you scroll,
// fuel = how much page is left. Decorative; the page reads fine without it.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function Hud() {
  const path = usePathname();
  const [gear, setGear] = useState('N');
  const speed = useRef<HTMLSpanElement>(null);
  const fuel = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY, lastT = performance.now(), shown = 0, raf = 0, v = 0;
    const secs = () => [...document.querySelectorAll<HTMLElement>('main section[id], main header[id]')];
    const tick = (t: number) => {
      const y = window.scrollY, dt = Math.max(16, t - lastT);
      const inst = Math.abs(y - last) / dt * 1000; // px per second
      v += (inst - v) * 0.12; last = y; lastT = t;
      const kmh = Math.min(199, Math.round(v / 22));
      shown += (kmh - shown) * 0.2;
      if (speed.current) speed.current.textContent = String(Math.round(shown)).padStart(3, ' ');
      const max = document.documentElement.scrollHeight - innerHeight;
      if (fuel.current) fuel.current.style.setProperty('--f', String(1 - (max > 0 ? y / max : 0)));
      root.current?.style.setProperty('--rev', String(Math.min(1, shown / 120)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const pick = () => {
      const list = secs(); let g = 0;
      list.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) g = i; });
      setGear(window.scrollY < 40 ? 'N' : String(Math.min(6, g + 1)));
    };
    pick(); addEventListener('scroll', pick, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', pick); };
  }, [path]);

  return (
    <div className="hud" ref={root} aria-hidden="true">
      <span className="hud__gear readout" key={gear}>{gear}</span>
      <span className="hud__col">
        <span className="hud__spd readout tnum"><span ref={speed}>  0</span><small>km/h</small></span>
        <span className="hud__fuel" ref={fuel}><i /><i /><i /><i /><i /><i /><i /><i /><b className="label">Page</b></span>
      </span>
      <style>{`
        .hud { --rev: 0; position: fixed; left: 16px; bottom: 16px; z-index: 40; display: flex; align-items: center; gap: 12px; padding: 10px 14px 10px 12px; border-radius: 12px; background: color-mix(in oklab, var(--glass) 92%, transparent); box-shadow: 0 0 0 1px var(--line), 0 12px 30px -12px rgb(0 0 0 / 0.6); color: var(--fg); pointer-events: none; }
        .hud::before { content: ""; position: absolute; left: 10px; right: 10px; top: -1px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, var(--mode) 0 calc(var(--rev) * 70%), var(--amber) calc(var(--rev) * 70%) calc(var(--rev) * 90%), var(--red) calc(var(--rev) * 90%) calc(var(--rev) * 100%), transparent calc(var(--rev) * 100%)); }
        .hud__gear { font-size: 40px; line-height: 1; width: 26px; text-align: center; color: var(--mode-ink); animation: gear 280ms var(--ease-out); }
        @keyframes gear { from { transform: translateY(-8px); opacity: 0; } }
        .hud__col { display: grid; gap: 6px; }
        .hud__spd { font-size: 22px; line-height: 1; display: flex; align-items: baseline; gap: 4px; }
        .hud__spd small { font: 600 10px var(--font-sans); letter-spacing: 0.1em; color: var(--fg-3); }
        .hud__fuel { --f: 1; display: flex; gap: 2px; align-items: center; }
        .hud__fuel i { width: 7px; height: 8px; border-radius: 1px; background: var(--line); }
        .hud__fuel i:nth-child(1) { background: var(--fg-2); }
        .hud__fuel i:nth-child(-n+8) { background: var(--line); }
        .hud__fuel b { margin-left: 6px; font-size: 9px; }
        ${[1,2,3,4,5,6,7,8].map((k) => `.hud__fuel i:nth-child(${k}) { opacity: calc(clamp(0, (var(--f) * 8 - ${k - 1}) * 9, 1) * 0.85 + 0.15); background: var(--fg-2); }`).join('\n')}
        @media (max-width: 640px) { .hud { display: none; } }
        @media print { .hud { display: none; } }
      `}</style>
    </div>
  );
}
