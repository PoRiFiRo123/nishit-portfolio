'use client';
// The ride mode is site-wide: it sets the accent colour everywhere and filters the rides.
import { useEffect, useState } from 'react';
import { MODES, type ModeId } from '../lib/data';

const EVT = 'nrk-mode';
export function applyMode(id: ModeId) {
  const m = MODES.find((x) => x.id === id) || MODES[0];
  document.documentElement.style.setProperty('--mode', m.color);
  document.documentElement.dataset.mode = m.id;
}
export function setMode(id: ModeId) {
  applyMode(id);
  try { localStorage.setItem('nrk-mode', id); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVT, { detail: id }));
}
export function useMode(): ModeId {
  const [mode, set] = useState<ModeId>('urban');
  useEffect(() => {
    let saved: ModeId = 'urban';
    try { saved = (localStorage.getItem('nrk-mode') as ModeId) || 'urban'; } catch { /* ignore */ }
    set(saved); applyMode(saved);
    const on = (e: Event) => set((e as CustomEvent).detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return mode;
}
