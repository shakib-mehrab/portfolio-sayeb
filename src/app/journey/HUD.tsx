import { useEffect, useState } from 'react';
import { motion, useScroll } from 'motion/react';
import { flyTo, journey, worlds } from './store';

type State = { index: number; moving: boolean; to: number };

const read = (): State => {
  const j = journey.get();
  const k = Math.floor(j);
  const f = j - k;
  const moving = f > 0.02 && f < 0.98;
  return { index: Math.round(j), moving, to: Math.min(worlds.length - 1, k + 1) };
};

// Ship instruments: where you are, whether you are travelling, and the route between worlds.
export function HUD() {
  const [state, setState] = useState(read);
  const { scrollYProgress } = useScroll();

  useEffect(
    () =>
      journey.on('change', () => {
        const next = read();
        setState((s) => (s.index === next.index && s.moving === next.moving && s.to === next.to ? s : next));
      }),
    [],
  );

  const here = worlds[state.index];
  const status = state.moving ? `In transit · ${worlds[state.to].name}` : state.index === 0 ? 'Home base' : here.name;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-5 md:px-10 pt-5 pb-10 pointer-events-none bg-gradient-to-b from-[#04040a]/80 to-transparent">
        <button onClick={() => flyTo('home')} className="pointer-events-auto brand sp-focus">
          Sayeb<span className="text-white/40">'s Universe</span>
        </button>
        <p className="hud-label hidden md:flex items-center gap-2" aria-live="polite">
          <span className="hud-dot" style={{ background: here.color, boxShadow: `0 0 10px ${here.color}` }} />
          {status}
        </p>
      </header>

      <nav aria-label="Route" className="hidden md:flex fixed right-7 top-1/2 -translate-y-1/2 z-50 flex-col items-end gap-5">
        <div className="absolute right-[3px] top-2 bottom-2 w-px bg-white/15">
          <motion.div className="absolute inset-0 origin-top bg-white/60" style={{ scaleY: scrollYProgress }} />
        </div>
        {worlds.map((w, i) => {
          const active = i === state.index && !state.moving;
          return (
            <button key={w.id} onClick={() => flyTo(w.id)} className="group relative flex items-center gap-3 sp-focus rounded" aria-current={active ? 'location' : undefined}>
              <span className={`hud-label transition-all duration-300 ${active ? 'opacity-100 text-white' : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'}`}>{w.label}</span>
              <span
                className="block rounded-full transition-all duration-300"
                style={{ width: 7, height: 7, background: active ? w.color : 'rgba(255,255,255,0.35)', boxShadow: active ? `0 0 12px ${w.color}` : 'none', transform: `scale(${active ? 1.4 : 1})` }}
              />
            </button>
          );
        })}
      </nav>

      <nav aria-label="Route" className="md:hidden fixed bottom-3 inset-x-3 z-50 rounded-full border border-white/10 bg-black/50 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="hud-label text-white truncate min-w-0" aria-live="polite">
          {status}
        </span>
        <div className="flex items-center gap-2.5">
          {worlds.map((w, i) => {
            const active = i === state.index;
            return (
              <button key={w.id} onClick={() => flyTo(w.id)} aria-label={w.label} className="p-1 -m-1 sp-focus rounded-full">
                <span className="block rounded-full transition-all duration-300" style={{ width: active ? 16 : 6, height: 6, background: active ? w.color : i < state.index ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.25)' }} />
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
