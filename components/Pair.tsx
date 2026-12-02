'use client';
// Contact, as the dash pairs a phone: it scans, your name shows up as a device as you type, then it pairs
// with a code and connects. With a form endpoint it emails Nishit; without one it composes a LinkedIn message.
import { useMemo, useRef, useState } from 'react';
import { SITE } from '../lib/data';
import Arrow from './Arrow';

const NEEDS = ['Hiring for a role', 'An app built', 'A website built', 'Just saying hi'];
type Stage = 'edit' | 'pairing' | 'sent' | 'copied' | 'failed';

export default function Pair() {
  const [name, setName] = useState('');
  const [need, setNeed] = useState(NEEDS[0]);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [stage, setStage] = useState<Stage>('edit');
  const code = useMemo(() => String(Math.floor(1000 + Math.random() * 9000)), [stage === 'pairing']);
  const nameRef = useRef<HTMLInputElement>(null), emailRef = useRef<HTMLInputElement>(null), msgRef = useRef<HTMLTextAreaElement>(null);
  const first = name.trim().split(/\s+/)[0];
  const device = first ? `${first}'s phone` : '';
  const compose = () => `Hi Nishit, I'm ${name.trim()}${email ? ` (${email.trim()})` : ''}. ${need}.\n\n${msg.trim()}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = 'Write your name so the dash can find your phone.';
    if (SITE.formEndpoint && !/^\S+@\S+\.\S+$/.test(email.trim())) er.email = 'Write an email address with an @, so Nishit can reply.';
    else if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) er.email = 'That email looks incomplete. Check the part after the @.';
    if (msg.trim().length < 10) er.msg = 'Write a line or two about what you need.';
    setErr(er);
    if (Object.keys(er).length) { (er.name ? nameRef : er.email ? emailRef : msgRef).current?.focus(); return; }
    setStage('pairing');
    const wait = new Promise((r) => setTimeout(r, 1600));
    if (SITE.formEndpoint) {
      try {
        const r = await fetch(SITE.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name, email, need, message: msg }) });
        await wait; setStage(r.ok ? 'sent' : 'failed');
      } catch { await wait; setStage('failed'); }
    } else {
      try { await navigator.clipboard.writeText(compose()); } catch { /* the message is shown below either way */ }
      await wait; setStage('copied');
    }
  };
  const busy = stage !== 'edit';

  return (
    <section className="section pair" id="pair" aria-labelledby="pair-h">
      <div className="wrap pair__grid">
        <div className="pair__head">
          <h2 id="pair-h" className="display h2">Pair with me.</h2>
          <p className="lede">Hiring, or want an app or a website built? Pair your phone with the dash and send a message. {SITE.formEndpoint ? 'It goes straight to my inbox.' : 'It becomes a message for my LinkedIn.'}</p>
          <a className="link-arrow" href={SITE.linkedin} target="_blank" rel="noopener">Or message me on LinkedIn <Arrow /></a>
        </div>

        <div className={`bt bt--${stage}`}>
          <div className="bt__top">
            <div className="bt__radar" aria-hidden="true"><i /><i /><i /><svg viewBox="0 0 20 20"><path d="m6 6 8 8-4 3V3l4 3-8 8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" /></svg></div>
            <div className="bt__status" aria-live="polite">
              <p className="label">Bluetooth</p>
              <p className="bt__title">
                {stage === 'edit' && (device ? 'Phone found' : 'Searching for phones…')}
                {stage === 'pairing' && 'Pairing…'}
                {stage === 'sent' && 'Connected. Message delivered.'}
                {stage === 'copied' && 'Connected. Message copied.'}
                {stage === 'failed' && 'Pairing failed.'}
              </p>
            </div>
          </div>
          <ul className="bt__list" aria-hidden="true">
            <li className={device ? 'is-found' : ''}><span className="bt__dev">{device || '·  ·  ·'}</span><span className="bt__sig"><i /><i /><i /><i /></span></li>
          </ul>

          {stage === 'pairing' && (
            <div className="bt__code" role="status">
              <p className="label">Confirm the code on both screens</p>
              <p className="readout bt__digits tnum">{code.split('').map((d, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }}>{d}</span>)}</p>
            </div>
          )}

          {(stage === 'sent' || stage === 'copied' || stage === 'failed') && (
            <div className="bt__done" role="status">
              {stage === 'sent' && <><p>Thanks, {first}. I reply from my own email.</p><button className="btn btn--line" onClick={() => { setStage('edit'); setMsg(''); }}>Send another</button></>}
              {stage === 'copied' && <><p>Your message is on the clipboard. Open LinkedIn and paste it into a message to me.</p><div className="bt__row"><a className="btn btn--go" href={SITE.linkedin} target="_blank" rel="noopener">Open LinkedIn<Arrow /></a><button className="btn btn--line" onClick={() => setStage('edit')}>Edit message</button></div><details><summary><svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 3l4 3-4 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Show the message</summary><pre>{compose()}</pre></details></>}
              {stage === 'failed' && <><p>Your words are still here. Try again, or message me on LinkedIn.</p><button className="btn btn--line" onClick={() => setStage('edit')}>Back to the message</button></>}
            </div>
          )}

          <form className="bt__form" onSubmit={submit} noValidate hidden={stage !== 'edit' && stage !== 'pairing'}>
            <div className="f">
              <label htmlFor="p-name">Your name</label>
              <input id="p-name" ref={nameRef} value={name} maxLength={40} autoComplete="name" onChange={(e) => setName(e.target.value)} aria-invalid={!!err.name} aria-describedby={err.name ? 'pe-name' : undefined} disabled={busy} />
              {err.name && <p className="f__err" id="pe-name">{err.name}</p>}
            </div>
            <fieldset className="f">
              <legend>Pairing for</legend>
              <div className="needs">{NEEDS.map((n) => <label key={n} className={`need ${need === n ? 'is-on' : ''}`}><input type="radio" name="need" checked={need === n} onChange={() => setNeed(n)} disabled={busy} />{n}</label>)}</div>
            </fieldset>
            <div className="f">
              <label htmlFor="p-email">Your email{SITE.formEndpoint ? '' : ' (optional)'}</label>
              <input id="p-email" ref={emailRef} type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err.email} aria-describedby={err.email ? 'pe-email' : undefined} disabled={busy} />
              {err.email && <p className="f__err" id="pe-email">{err.email}</p>}
            </div>
            <div className="f">
              <label htmlFor="p-msg">Message</label>
              <textarea id="p-msg" ref={msgRef} rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} aria-invalid={!!err.msg} aria-describedby={err.msg ? 'pe-msg' : undefined} disabled={busy} />
              {err.msg && <p className="f__err" id="pe-msg">{err.msg}</p>}
            </div>
            <button className="btn btn--go" type="submit" disabled={busy}>{stage === 'pairing' ? 'Pairing…' : SITE.formEndpoint ? 'Pair and send' : 'Pair and copy'}<Arrow /></button>
          </form>
        </div>
      </div>
      <style>{`
        .pair__grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 72px; align-items: start; }
        .pair__head { display: grid; gap: 22px; position: sticky; top: 120px; }
        .pair__head .link-arrow { justify-self: start; }
        .bt { border-radius: 24px; padding: clamp(22px, 3vw, 36px); background: var(--glass); box-shadow: 0 0 0 1px var(--line), 0 40px 80px -40px rgb(0 0 0 / 0.6); display: grid; gap: 22px; }
        .bt__top { display: flex; align-items: center; gap: 18px; }
        .bt__radar { position: relative; width: 64px; height: 64px; display: grid; place-items: center; color: var(--mode-ink); flex: none; }
        .bt__radar svg { width: 26px; height: 26px; position: relative; }
        .bt__radar i { position: absolute; inset: 0; border-radius: 50%; border: 1.5px solid var(--mode); opacity: 0; animation: radar 2.4s var(--ease-out) infinite; }
        .bt__radar i:nth-child(2) { animation-delay: 0.8s } .bt__radar i:nth-child(3) { animation-delay: 1.6s }
        @keyframes radar { from { transform: scale(0.35); opacity: 0.9; } to { transform: scale(1.15); opacity: 0; } }
        .bt--sent .bt__radar i, .bt--copied .bt__radar i, .bt--failed .bt__radar i { animation: none; }
        .bt--failed .bt__radar { color: var(--red); }
        .bt__status { display: grid; gap: 6px; } .bt__status p { margin: 0; }
        .bt__title { font: 700 26px/1.1 var(--font-sans); font-stretch: 75%; }
        .bt__list { list-style: none; margin: 0; padding: 0; }
        .bt__list li { display: flex; justify-content: space-between; align-items: center; height: 52px; padding: 0 16px; border-radius: 12px; background: var(--glass-2); box-shadow: inset 0 0 0 1px var(--line); color: var(--fg-3); }
        .bt__list li.is-found { color: var(--fg); box-shadow: inset 0 0 0 1.5px var(--mode); animation: found 360ms var(--ease-out); }
        @keyframes found { from { transform: translateY(6px); opacity: 0.4; } }
        .bt__dev { font-weight: 600; font-size: 17px; }
        .bt__sig { display: flex; gap: 3px; align-items: flex-end; height: 16px; }
        .bt__sig i { width: 4px; border-radius: 1px; background: var(--line); }
        .bt__sig i:nth-child(1) { height: 25% } .bt__sig i:nth-child(2) { height: 50% } .bt__sig i:nth-child(3) { height: 75% } .bt__sig i:nth-child(4) { height: 100% }
        .is-found .bt__sig i { background: var(--mode); }
        .bt__code { text-align: center; padding: 20px; border-radius: 14px; background: var(--glass-2); box-shadow: inset 0 0 0 1px var(--line); }
        .bt__code p { margin: 0; }
        .bt__digits { font-size: 72px; line-height: 1; letter-spacing: 0.2em; color: var(--mode-ink); margin-top: 10px !important; }
        .bt__digits span { display: inline-block; animation: digit 300ms var(--ease-out) both; }
        @keyframes digit { from { opacity: 0; transform: translateY(10px); } }
        .bt__done { display: grid; gap: 16px; justify-items: start; }
        .bt__done p { margin: 0; color: var(--fg-2); font-size: 18px; }
        .bt__row { display: flex; flex-wrap: wrap; gap: 12px; }
        .bt__done details { color: var(--fg-3); font-size: 14px; }
        .bt__done summary { list-style: none; cursor: pointer; display: inline-flex; gap: 6px; align-items: center; } .bt__done summary::-webkit-details-marker { display: none; }
        .chev { width: 12px; height: 12px; transition: transform 200ms var(--ease-out); } details[open] .chev { transform: rotate(90deg); }
        .bt__done pre { white-space: pre-wrap; font: 400 14px/1.5 var(--font-mono); margin: 8px 0 0; color: var(--fg-2); }
        .bt__form { display: grid; gap: 20px; }
        .bt__form[hidden] { display: none; }
        .f { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; }
        .f > label, .f > legend { font-weight: 600; font-size: 14px; color: var(--fg-2); padding: 0; }
        .f input, .f textarea { width: 100%; font: 400 16px/1.5 var(--font-sans); color: var(--fg); background: var(--glass-2); border: 0; border-radius: 10px; box-shadow: inset 0 0 0 1px var(--line); padding: 12px 14px; outline: 0; resize: vertical; transition: box-shadow 200ms ease; }
        .f input:focus, .f textarea:focus { box-shadow: inset 0 0 0 2px var(--mode); }
        .f [aria-invalid="true"] { box-shadow: inset 0 0 0 2px var(--red); }
        .f__err { margin: 0; color: var(--red); font-size: 14px; }
        .needs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
        .need { position: relative; display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 999px; box-shadow: inset 0 0 0 1px var(--line); font-size: 15px; cursor: pointer; transition: box-shadow 180ms ease, background-color 180ms ease, color 180ms ease; }
        .need input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
        .need.is-on { box-shadow: inset 0 0 0 2px var(--mode); background: color-mix(in oklab, var(--mode) 14%, transparent); }
        .need:has(input:focus-visible) { outline: 2px solid var(--mode); outline-offset: 2px; }
        .bt__form .btn { justify-self: start; }
        .bt__form .btn:disabled { opacity: 0.7; cursor: default; }
        @media (max-width: 900px) { .pair__grid { grid-template-columns: minmax(0, 1fr); gap: 40px; } .pair__head { position: static; } .bt__digits { font-size: 56px; } }
      `}</style>
    </section>
  );
}
