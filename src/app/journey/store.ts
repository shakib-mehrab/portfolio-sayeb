import { motionValue } from 'motion/react';
import { portfolioData } from '../data';

export type World = {
  id: string;
  label: string;
  name: string;
  aura: string;
  color: string;
  distance?: number;
};

export const worlds: World[] = portfolioData.worlds;

// Where you are on the route as a fractional world index: 2 means parked at world 2,
// 2.4 means 40% of the way from world 2 to world 3. The 3D camera and the HUD both read it.
export const journey = motionValue(0);
// How far you have scrolled through the world you are parked at, 0..1 (gives the camera a slow drift).
export const dwell = motionValue(0);

// Pointer (or phone tilt) position, -1..1 on each axis, for parallax.
export const pointer = { x: motionValue(0), y: motionValue(0) };

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

type Stop = { start: number; end: number };
let stops: Stop[] = [];

// Each world section is a "stop": the camera stays parked while the section passes the middle of
// the screen, and flies to the next world while the transit block between two sections scrolls by.
function measure() {
  const vh = window.innerHeight;
  stops = worlds.map((w) => {
    const el = document.querySelector<HTMLElement>(`[data-world="${w.id}"]`);
    if (!el) return { start: 0, end: 0 };
    const top = el.getBoundingClientRect().top + window.scrollY;
    return { start: top - vh * 0.5, end: Math.max(top - vh * 0.5, top + el.offsetHeight - vh * 0.5) };
  });
  update();
}

function update() {
  if (!stops.length) return;
  const y = window.scrollY;
  let pos = 0;
  let d = 0;
  for (let k = 0; k < stops.length; k++) {
    const s = stops[k];
    if (y <= s.end || k === stops.length - 1) {
      if (k === 0 || y >= s.start) {
        pos = k;
        d = s.end > s.start ? Math.min(1, Math.max(0, (y - s.start) / (s.end - s.start))) : 0;
      } else {
        const prev = stops[k - 1];
        const t = (y - prev.end) / Math.max(1, s.start - prev.end);
        pos = k - 1 + smooth(Math.min(1, Math.max(0, t)));
        d = 0;
      }
      break;
    }
  }
  journey.set(pos);
  dwell.set(d);
}

let started = false;
export function startJourneyTracking() {
  if (started) return;
  started = true;
  measure();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  // Images load and fonts swap after first paint; re-measure when the page changes height.
  new ResizeObserver(measure).observe(document.body);
}

export function flyTo(id: string) {
  if (id === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.querySelector<HTMLElement>(`[data-world="${id}"]`);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.15, behavior: 'smooth' });
}
