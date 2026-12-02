import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Gallery from '../../../components/Gallery';
import Footer from '../../../components/Footer';
import CopyButton from '../../../components/CopyButton';
import Arrow from '../../../components/Arrow';
import { MODES, PROJECTS } from '../../../lib/data';

export function generateStaticParams() { return PROJECTS.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  return p ? { title: `${p.name}: ${p.family}`, description: p.oneLiner } : {};
}

// Turn-by-turn icons for the "how it works" route
function Turn({ k }: { k: number }) {
  const d = k === 0 ? 'M12 21V5M6 11l6-6 6 6' : k % 2 ? 'M8 21v-8a4 4 0 0 1 4-4h8M16 5l4 4-4 4' : 'M16 21v-8a4 4 0 0 0-4-4H4M8 5 4 9l4 4';
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default async function TripLog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const m = MODES.find((x) => x.id === p.mode)!;
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const nm = MODES.find((x) => x.id === next.mode)!;
  const clone = p.repo ? `git clone ${p.repo}` : '';
  return (
    <>
      <article className="tl" style={{ ['--mode' as any]: m.color }}>
        <header className="tl__head wrap" id="trip">
          <Link className="link-arrow tl__back" href="/#rides"><Arrow dir="left" />All rides</Link>
          <h1 className="display tl__title">{p.name}</h1>
          <p className="tl__one">{p.oneLiner}</p>
          <dl className="tl__comp">
            <div><dt className="label">Mode</dt><dd><span className="pill">{m.name}</span></dd></div>
            <div><dt className="label">Type</dt><dd>{p.family}</dd></div>
            <div><dt className="label">Status</dt><dd>{p.status}</dd></div>
            <div><dt className="label">Ride {String(i + 1).padStart(2, '0')}</dt><dd className="readout tnum">of {String(PROJECTS.length).padStart(2, '0')}</dd></div>
          </dl>
          {p.repo && <a className="btn btn--go tl__code" href={p.repo} target="_blank" rel="noopener">Read the code on GitHub<Arrow /></a>}
        </header>

        <section className="wrap tl__grid" aria-label="Screens and summary" id="screens">
          <div className="tl__screens" data-reveal><Gallery p={p} /></div>
          <div className="tl__sum" data-reveal="0.08">
            <h2 className="label tl__h">Trip summary</h2>
            <p className="tl__lead">{p.summary}</p>
            <h2 className="label tl__h tl__h--gap">Built with</h2>
            <ul className="tl__stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </section>

        <section className="wrap tl__nav" aria-labelledby="h-route" id="route-taken" data-reveal>
          <h2 id="h-route" className="display tl__h2">How it works, turn by turn.</h2>
          <ol className="turns">
            {p.blocks.map((b, k) => (
              <li key={b} className="turn">
                <span className="turn__icon"><Turn k={k} /></span>
                <span className="turn__dist readout">{k === 0 ? 'Start' : k === p.blocks.length - 1 ? 'Arrive' : `Then`}</span>
                <span className="turn__name">{b}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap tl__cols" aria-label="Highlights and specs">
          <div data-reveal>
            <h2 className="display tl__h2">Highlights.</h2>
            <ul className="hl">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <h3 className="label tl__h tl__h--gap">Made for</h3>
            <ul className="hl hl--for">{p.applications.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <div data-reveal="0.08">
            <h2 className="display tl__h2">Spec sheet.</h2>
            <table className="spec">
              <thead><tr><th scope="col">Part</th><th scope="col">What it does</th></tr></thead>
              <tbody>{p.pins.map((r) => <tr key={r.name}><td className="readout">{r.name}</td><td>{r.fn}</td></tr>)}</tbody>
            </table>
            {p.repo && (
              <div className="tl__clone">
                <code className="mono">{clone}</code>
                <CopyButton text={clone} />
              </div>
            )}
          </div>
        </section>

        <nav className="tl__next" aria-label="More rides">
          <Link href={`/projects/${prev.slug}/`} className="nx"><span className="label"><Arrow dir="left" /> Previous ride</span><span className="display">{prev.name}</span></Link>
          <Link href={`/projects/${next.slug}/`} className="nx nx--next" style={{ ['--c' as any]: nm.color }}><span className="label">Next ride <Arrow /></span><span className="display">{next.name}</span></Link>
        </nav>
      </article>
      <Footer />
      <style>{`
        .tl__head { padding: calc(var(--nav-h) + 48px) 0 56px; display: grid; gap: 22px; position: relative; }
        .tl__back { justify-self: start; }
        .tl__title { font-size: clamp(72px, 12vw, 190px); animation: rise 900ms var(--ease-out) both; }
        .tl__title::after { content: ""; display: block; height: 6px; width: 0; margin-top: 18px; border-radius: 3px; background: var(--mode); animation: bar 1100ms var(--ease-out) 200ms forwards; }
        @keyframes bar { to { width: min(320px, 50%); } }
        @keyframes rise { from { opacity: 0; transform: translateY(30px); } }
        .tl__one { margin: 0; font-size: clamp(20px, 1.8vw, 26px); color: var(--fg-2); max-width: 40ch; }
        .tl__comp { display: grid; grid-template-columns: repeat(4, minmax(0, auto)); justify-content: start; gap: 12px 48px; margin: 8px 0 0; padding: 18px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .tl__comp div { display: grid; gap: 8px; } .tl__comp dd { margin: 0; font-weight: 600; font-size: 17px; }
        .tl__comp .readout { font-size: 24px; line-height: 1; color: var(--fg-2); }
        .tl__code { justify-self: start; }
        .tl__grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 56px; align-items: start; }
        .tl__sum { position: sticky; top: 100px; display: grid; gap: 16px; }
        .tl__h { margin: 0; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
        .tl__h--gap { margin-top: 28px; }
        .tl__lead { margin: 0; font-size: clamp(19px, 1.5vw, 22px); line-height: 1.55; }
        .tl__stack { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
        .tl__stack li { padding: 8px 12px; border-radius: 8px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--line); font-weight: 600; font-size: 14px; }
        .tl__h2 { font-size: clamp(44px, 5vw, 76px); margin-bottom: 32px; }
        .tl__nav { margin-top: 140px; }
        .turns { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; counter-reset: t; }
        .turn { position: relative; display: grid; gap: 10px; padding: 22px; border-radius: 16px; background: var(--glass); box-shadow: 0 0 0 1px var(--line); }
        .turn__icon { width: 52px; height: 52px; border-radius: 12px; display: grid; place-items: center; background: var(--mode); color: #021018; }
        .turn__icon svg { width: 30px; height: 30px; }
        .turn__dist { font-size: 26px; line-height: 1; color: var(--fg-3); }
        .turn__name { font: 700 22px/1.15 var(--font-sans); font-stretch: 80%; }
        .tl__cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 64px; margin-top: 140px; }
        .hl { list-style: none; margin: 0; padding: 0; }
        .hl li { position: relative; padding: 14px 0 14px 30px; border-bottom: 1px solid var(--line); font-size: 17px; }
        .hl li::before { content: ""; position: absolute; left: 2px; top: 23px; width: 14px; height: 6px; border-radius: 3px; background: var(--mode); }
        .hl--for li::before { background: var(--fg-3); }
        .spec { width: 100%; border-collapse: collapse; font-size: 16px; }
        .spec th { text-align: left; padding: 0 16px 12px 0; border-bottom: 1px solid var(--fg-2); font: 600 12px var(--font-sans); letter-spacing: 0.14em; text-transform: uppercase; color: var(--fg-3); }
        .spec td { padding: 14px 16px 14px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
        .spec td:first-child { width: 110px; font-size: 20px; color: var(--mode-ink); }
        .tl__clone { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 28px; }
        .tl__clone code { padding: 13px 16px; border-radius: 10px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--line); font-size: 14px; overflow-x: auto; max-width: 100%; }
        .tl__next { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; width: min(100% - 2 * var(--gut), var(--max)); margin: 140px auto 0; }
        .nx { display: grid; gap: 16px; padding: 40px; border-radius: 22px; background: var(--glass); box-shadow: 0 0 0 1px var(--line); text-decoration: none; transition: box-shadow 260ms ease; }
        .nx .label { display: inline-flex; gap: 6px; align-items: center; } .nx .arrow { width: 14px; height: 14px; }
        .nx .display { font-size: clamp(40px, 5vw, 80px); transition: transform 400ms var(--ease-out); }
        .nx--next { box-shadow: 0 0 0 1.5px var(--c); }
        @media (hover: hover) and (pointer: fine) { .nx:hover { box-shadow: 0 0 0 2px var(--c, var(--fg-2)); } .nx:hover .display { transform: translateX(8px); } }
        @media (max-width: 900px) {
          .tl__grid, .tl__cols, .tl__next { grid-template-columns: minmax(0, 1fr); gap: 40px; }
          .tl__sum { position: static; }
          .tl__comp { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tl__nav, .tl__cols { margin-top: 96px; }
        }
      `}</style>
    </>
  );
}
