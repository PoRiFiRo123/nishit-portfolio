'use client';
// A serial console on the bench: the old terminal portfolio, still answering.
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, CAREER, SITE } from '../lib/data';

type Line = { t: string; c?: string; href?: string };
const HELP: [string, string][] = [['about', 'who I am'], ['projects', 'every ride so far'], ['career', 'the route so far'], ['contact', 'where to reach me'], ['github', 'my code'], ['clear', 'clear the screen']];

export default function Console() {
  const [lines, setLines] = useState<Line[]>([{ t: 'RTX diagnostics, 115200 baud. Type help.', c: 'ok' }]);
  const [val, setVal] = useState('');
  const hist = useRef<string[]>([]); const hi = useRef(0);
  const out = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase(); if (!cmd) return;
    hist.current.push(cmd); hi.current = hist.current.length;
    const add: Line[] = [{ t: cmd, c: 'cmd' }];
    switch (cmd) {
      case 'help': add.push({ t: 'Commands:', c: 'hi' }, ...HELP.map(([a, b]) => ({ t: `  ${a.padEnd(10)}${b}` }))); break;
      case 'about': add.push({ t: `${SITE.fullName}, ${SITE.role.toLowerCase()} in ${SITE.city}.` }, { t: 'AI and ML graduate from BNMIT. I build apps, AI projects and home-lab hardware.', c: 'dim' }); break;
      case 'projects': case 'ls': PROJECTS.forEach((p) => add.push({ t: `  ${p.mode.toUpperCase().padEnd(7)}${p.name.padEnd(20)}${p.status}`, href: `/projects/${p.slug}/` })); break;
      case 'career': CAREER.forEach((c) => add.push({ t: `  ${(c.when || '·').padEnd(9)}${c.role}, ${c.org}`, c: c.now ? 'ok' : undefined })); break;
      case 'contact': add.push({ t: 'Use the pairing screen below, or message me on LinkedIn:' }, { t: '  linkedin.com/in/nishitrk', href: SITE.linkedin }); break;
      case 'github': add.push({ t: '  github.com/PoRiFiRo123', href: SITE.github }); break;
      case 'clear': setLines([]); return;
      case 'sudo': case 'sudo su': add.push({ t: 'Permission denied. This console only reads.', c: 'dim' }); break;
      default: add.push({ t: `${cmd}: command not found. Type help.`, c: 'dim' });
    }
    setLines((l) => [...l, ...add]);
  };
  useEffect(() => { const o = out.current; if (o) o.scrollTop = o.scrollHeight; }, [lines]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return; started.current = true; io.disconnect();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return run('help');
      let k = 0; const word = 'help';
      const t = setInterval(() => { k++; setVal(word.slice(0, k)); if (k === word.length) { clearInterval(t); setTimeout(() => { setVal(''); run('help'); }, 180); } }, 110);
    }, { threshold: 0.6 });
    io.observe(out.current!); return () => io.disconnect();
  }, []);

  return (
    <section className="section con" id="diagnostics" aria-labelledby="con-h">
      <div className="wrap con__grid">
        <div className="con__head">
          <h2 id="con-h" className="display h2">Diagnostics mode.</h2>
          <p className="lede">Plug in a laptop and the bike talks back. My old portfolio was a terminal, and it still answers here, reading the same rides and route as this page.</p>
          <div className="con__chips">{HELP.slice(0, 5).map(([c]) => <button key={c} type="button" className="con__chip" onClick={() => run(c)}>{c}</button>)}</div>
        </div>
        <div className="con__dev">
          <div className="con__screen">
            <div className="con__out" ref={out} role="log" aria-live="polite">
              {lines.map((l, i) => l.href
                ? <a key={i} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener" className="con__l con__link">{l.t}</a>
                : <div key={i} className={`con__l ${l.c ? 'con__' + l.c : ''}`}>{l.t || ' '}</div>)}
            </div>
            <form className="con__in" onSubmit={(e) => { e.preventDefault(); run(val); setVal(''); }}>
              <label htmlFor="con-input" className="con__ps">rtx@diag:~$</label>
              <input id="con-input" value={val} onChange={(e) => setVal(e.target.value)} autoComplete="off" spellCheck={false} autoCapitalize="off"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && hist.current.length) { e.preventDefault(); hi.current = Math.max(0, hi.current - 1); setVal(hist.current[hi.current]); }
                  else if (e.key === 'ArrowDown') { e.preventDefault(); hi.current = Math.min(hist.current.length, hi.current + 1); setVal(hist.current[hi.current] || ''); }
                  else if (e.key === 'Tab') { const m = HELP.map(([c]) => c).filter((c) => c.startsWith(val.trim().toLowerCase())); if (val && m.length === 1) { e.preventDefault(); setVal(m[0]); } }
                }} />
            </form>
          </div>
          <div className="con__foot mono" aria-hidden="true"><span>OBD · USB-C</span><span className="con__led" />TX</div>
        </div>
      </div>
      <style>{`
        .con__grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 64px; align-items: center; }
        .con__head { display: grid; gap: 22px; }
        .con__chips { display: flex; flex-wrap: wrap; gap: 10px; }
        .con__chip { border: 0; cursor: pointer; height: 38px; padding: 0 14px; border-radius: 8px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--line); font: 500 14px var(--font-mono); color: var(--fg); transition: transform 140ms var(--ease-out), box-shadow 200ms ease; } .con__chip:hover { box-shadow: inset 0 0 0 1.5px var(--mode); }
        .con__chip:active { transform: translateY(1px) scale(0.97); }
        .con__dev { background: #262b29; border-radius: 18px; padding: 18px 18px 12px; box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.55), inset 0 2px 0 rgb(255 255 255 / 0.07); }
        .con__screen { background: #0b130f; border-radius: 10px; box-shadow: inset 0 0 0 2px #050806, inset 0 0 40px rgb(0 0 0 / 0.6); color: #b9f2c9; font: 400 15px/1.65 var(--font-mono); }
        .con__out { height: 360px; overflow-y: auto; padding: 18px 20px 4px; text-shadow: 0 0 6px rgb(120 255 170 / 0.25); }
        .con__l { white-space: pre-wrap; overflow-wrap: anywhere; display: block; }
        .con__cmd::before { content: "rtx@diag:~$ "; color: var(--mode); }
        .con__cmd { color: #fff; } .con__hi { color: var(--mode); } .con__dim { color: #6f9a80; } .con__ok { color: #7ee0a1; }
        .con__link { color: #9fd8ff; text-decoration: none; } .con__link:hover { text-decoration: underline; }
        .con__in { display: flex; gap: 10px; align-items: center; padding: 10px 20px 16px; }
        .con__ps { color: var(--mode); white-space: nowrap; }
        .con__in input { flex: 1; min-width: 0; height: 32px; border: 0; outline: 0; background: transparent; color: #fff; font: inherit; font-size: 16px; caret-color: var(--mode); }
        .con__in:focus-within { box-shadow: inset 0 2px 0 var(--mode); }
        .con__foot { display: flex; gap: 10px; align-items: center; justify-content: flex-end; padding-top: 10px; color: #8c9792; font-size: 11px; letter-spacing: 0.1em; }
        .con__foot span:first-child { margin-right: auto; }
        .con__led { width: 7px; height: 7px; border-radius: 50%; background: #7ee0a1; box-shadow: 0 0 8px #7ee0a1; animation: led 1.6s steps(2) infinite; }
        @keyframes led { 50% { opacity: 0.25; } }
        @media (max-width: 900px) { .con__grid { grid-template-columns: minmax(0, 1fr); gap: 36px; } .con__out { height: 300px; } .con__screen { font-size: 13.5px; } }
      `}</style>
    </section>
  );
}
