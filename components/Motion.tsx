'use client';
// Smooth scroll (Lenis) driving GSAP ScrollTrigger, plus the shared reveal: content is visible by default,
// and only fades up from 24px when motion is allowed.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    (window as any).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // in-page anchors scroll through Lenis
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"], a[href^="/#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute('href')!.replace(/^\/?#/, '');
      const el = id ? document.getElementById(id) : null;
      if (el && (location.pathname === '/' || a.getAttribute('href')!.startsWith('#'))) { e.preventDefault(); lenis.scrollTo(el, { offset: -72 }); history.replaceState(null, '', '#' + id); }
    };
    document.addEventListener('click', onClick);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); document.removeEventListener('click', onClick); };
  }, []);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    document.documentElement.classList.add('js-motion');
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        const d = Number(el.dataset.reveal || 0);
        gsap.to(el, { opacity: 1, y: 0, duration: 0.9, delay: d, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    });
    const id = setTimeout(() => ScrollTrigger.refresh(), 300);
    if (location.hash) setTimeout(() => { const el = document.getElementById(location.hash.slice(1)); el && (window as any).__lenis?.scrollTo(el, { offset: -72, immediate: true }); }, 50);
    return () => { clearTimeout(id); ctx.revert(); };
  }, [path]);
  return null;
}
