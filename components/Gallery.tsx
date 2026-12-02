'use client';
// Package photos on a datasheet: the real screens, with switches. Paisa Pulse swaps both phones by
// screen and theme; web projects flip between their captured views.
import { useState } from 'react';
import type { Project } from '../lib/data';

const SCREENS = [['home', 'Home'], ['activity', 'Activity'], ['accounts', 'Accounts'], ['add', 'Add']] as const;

function Seg<T extends string>({ label, items, value, onChange }: { label: string; items: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

export default function Gallery({ p }: { p: Project }) {
  const [screen, setScreen] = useState<(typeof SCREENS)[number][0]>('home');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [view, setView] = useState(0);
  const s = p.shots;
  return (
    <div className="gal">
      {s.kind === 'phones' && (
        <>
          <div className="gal__stage gal__stage--phones">
            {(['ios', 'android'] as const).map((pl) => (
              <figure key={pl} className={`ph ph--${pl}`}>
                <img key={`${pl}-${screen}-${theme}`} src={`/shots/paisa-${pl}-${screen}-${theme}.webp`} alt={`Paisa Pulse on ${pl === 'ios' ? 'iPhone' : 'Android'}, ${screen} screen, ${theme} mode`} />
                <figcaption className="mono">{pl === 'ios' ? 'iPhone · SwiftUI' : 'Android · Compose'}</figcaption>
              </figure>
            ))}
          </div>
          <div className="gal__ctrl">
            <Seg label="Screen" items={SCREENS} value={screen} onChange={setScreen} />
            <Seg label="Theme" items={[['dark', 'Dark'], ['light', 'Light']] as const} value={theme} onChange={setTheme} />
          </div>
        </>
      )}
      {s.kind === 'browser' && (
        <>
          <div className="gal__stage gal__stage--browser">
            <div className="bw">
              <div className="bw__bar"><i /><i /><i /><span className="mono">{s.url}</span></div>
              <div className="bw__view">{s.views.map((v, i) => <img key={v.src} src={v.src} alt={v.alt} className={i === view ? 'is-on' : ''} aria-hidden={i !== view} />)}</div>
            </div>
          </div>
          {s.views.length > 1 && <div className="gal__ctrl"><Seg label="View" items={s.views.map((v, i) => [String(i), v.label] as const)} value={String(view)} onChange={(v) => setView(Number(v))} /></div>}
        </>
      )}
      {s.kind === 'terminal' && (
        <div className="gal__stage gal__stage--term" role="img" aria-label="Terminal starting the F1 predictor dashboard">
          {s.lines.map((l, i) => <div key={i} style={{ animationDelay: `${i * 160}ms` }} className={l.startsWith('$') ? 'cmd' : l.startsWith('●') ? 'ok' : ''}>{l || ' '}</div>)}
        </div>
      )}
      {s.kind === 'none' && (
        <div className="gal__stage gal__stage--none">
          <p>No screens for this one: it lives on a wall, a TV and a motorcycle. The route below shows how it fits together.</p>
        </div>
      )}
      <style>{`
        .gal { display: grid; gap: 18px; }
        .gal__stage { position: relative; border-radius: 14px; overflow: hidden; background: var(--glass); box-shadow: 0 0 0 1px var(--line); }
        .gal__stage--phones { display: flex; justify-content: center; gap: clamp(16px, 4vw, 48px); padding: clamp(28px, 4vw, 48px) 16px; background: radial-gradient(90% 80% at 50% 0%, color-mix(in oklab, var(--mode) 28%, var(--glass)), var(--glass) 70%); }
        .ph { margin: 0; width: min(250px, 42%); display: grid; gap: 12px; justify-items: center; animation: float 7s ease-in-out infinite; }
        .ph--android { margin-top: 56px; animation-delay: -3.5s; }
        .ph img { width: 100%; border-radius: 30px; border: 7px solid #090a0a; box-shadow: 0 30px 60px -28px rgb(0 0 0 / 0.7); animation: swap 380ms var(--ease-out); }
        .ph figcaption { color: var(--fg-3); font-size: 12px; letter-spacing: 0.08em; }
        @keyframes swap { from { opacity: 0.2; transform: scale(0.98); } }
        @keyframes float { 50% { transform: translateY(-10px); } }
        .gal__stage--browser { padding: clamp(20px, 3vw, 40px); }
        .bw { border-radius: 10px; overflow: hidden; background: #fff; box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.7); transition: transform 500ms var(--ease-out); }
        @media (hover: hover) and (pointer: fine) { .gal__stage--browser:hover .bw { transform: translateY(-4px) rotate(-0.4deg); } }
        .bw__bar { height: 34px; display: flex; align-items: center; gap: 7px; padding: 0 14px; background: #eef0ef; color: #5b6560; font-size: 12px; }
        .bw__bar i { width: 10px; height: 10px; border-radius: 50%; background: #cfd4d1; }
        .bw__bar span { margin-left: 10px; }
        .bw__view { position: relative; aspect-ratio: 16 / 10; }
        .bw__view img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top left; opacity: 0; transition: opacity 350ms ease; }
        .bw__view img.is-on { opacity: 1; }
        .gal__stage--term { background: #0b100d; color: #cfe0d5; font: 400 clamp(14px, 1.2vw, 17px)/1.8 var(--font-mono); padding: clamp(24px, 3vw, 44px); min-height: 380px; }
        .gal__stage--term div { animation: type 300ms var(--ease-out) both; }
        .gal__stage--term .cmd { color: #fff; } .gal__stage--term .ok { color: #7ee0a1; }
        @keyframes type { from { opacity: 0; transform: translateX(-6px); } }
        .gal__stage--none { padding: 48px; color: var(--fg); font-size: 20px; line-height: 1.5; }
        .gal__stage--none p { margin: 0; max-width: 34ch; }
        .gal__ctrl { display: flex; flex-wrap: wrap; gap: 12px; }
        .seg { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 999px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--line); }
        .seg button { min-height: 40px; padding: 0 16px; border: 0; border-radius: 999px; background: transparent; cursor: pointer; font-weight: 500; font-size: 15px; transition: background-color 180ms ease, color 180ms ease, transform 120ms var(--ease-out); }
        .seg button:active { transform: scale(0.97); }
        .seg button[aria-pressed="true"] { background: var(--mode); color: #021018; }
        @media (prefers-reduced-motion: reduce) { .ph { animation: none; } }
      `}</style>
    </div>
  );
}
