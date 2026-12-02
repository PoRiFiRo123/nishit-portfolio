'use client';
// About: one statement whose words take current, one by one, as it scrolls through the screen.
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const TEXT = 'I studied artificial intelligence and machine learning at BNMIT in Bengaluru. Most of what I build began as something I wanted for myself: a money app for Indian spending, an ad-free home screen for my TV, a dashboard for my bike.';
const STRONG = new Set(['money', 'app', 'TV,', 'dashboard', 'bike.']);

export default function Statement() {
  const p = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = p.current!.querySelectorAll('.w');
    const tw = gsap.fromTo(words, { '--on': 0 }, { '--on': 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: p.current, start: 'top 75%', end: 'bottom 45%', scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, []);
  return (
    <section className="section stmt" id="about" aria-labelledby="about-h">
      <div className="wrap">
        <h2 id="about-h" ref={p as any} className="stmt__p">{TEXT.split(' ').map((w, i) => <span key={i} className={`w ${STRONG.has(w) ? 'w--hot' : ''}`}>{w} </span>)}</h2>
      </div>
      <style>{`
        .stmt { padding-block: clamp(80px, 9vw, 128px); }
        .stmt__p { margin: 0; font: 600 clamp(34px, 4.6vw, 72px)/1.04 var(--font-sans); font-stretch: 76%; letter-spacing: -0.015em; max-width: 26ch; }
        .w { --on: 1; color: color-mix(in oklab, var(--fg) calc(14% + var(--on) * 86%), var(--bg)); }
        .w--hot { color: color-mix(in oklab, var(--mode-ink) calc(14% + var(--on) * 86%), var(--bg)); }
        .js-motion .w { --on: 0; }
      `}</style>
    </section>
  );
}
