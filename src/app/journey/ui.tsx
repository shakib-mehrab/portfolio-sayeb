import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { worlds } from './store';

// Moves its content at a different speed from the page, so layers drift apart as you scroll.
export function Parallax({ speed = 0.2, className = '', children }: { speed?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 120}px`, `${speed * -120}px`]);
  return (
    <motion.div ref={ref} className={className} style={{ y: reduce ? 0 : y }}>
      {children}
    </motion.div>
  );
}

// Fades and lifts content in the first time it comes into view.
export function Reveal({ delay = 0, className = '', children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// A world stop. The camera parks at this world while the section scrolls by; the text sits on
// the side of the screen the world leaves free.
export function WorldBody({
  index,
  side,
  kicker,
  title,
  children,
  wide = false,
}: {
  index: number;
  side: 'left' | 'right';
  kicker: string;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  const w = worlds[index];
  return (
    <section id={w.id} data-world={w.id} className="world" aria-label={w.name}>
      <div className={`world-col ${side === 'right' ? 'md:ml-auto' : ''} ${wide ? 'is-wide' : ''}`}>
        <Reveal>
          <p className="hud-label flex items-center gap-3">
            <span className="tabular-nums" style={{ color: w.color }}>
              {String(index).padStart(2, '0')}
            </span>
            <span className="h-px w-8 bg-white/30" />
            {w.name}
          </p>
          <p className="hud-label mt-5 text-white/70">{kicker}</p>
          <h2 className="font-display world-title">{title}</h2>
        </Reveal>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

// The flight between two worlds: a long stretch of scroll with a single line of text,
// while the camera crosses the gap.
export function Transit({ to, line }: { to: number; line: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const opacity = useTransform(scrollYProgress, [0.25, 0.42, 0.58, 0.75], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0.2, 0.8], [60, -60]);
  const w = worlds[to];
  return (
    <div ref={ref} className="transit" aria-hidden>
      <motion.div style={{ opacity, y }} className="sticky top-[38vh] text-center px-6">
        <p className="font-display transit-line">{line}</p>
        <p className="hud-label mt-6 flex items-center justify-center gap-3">
          <span className="hud-dot" style={{ background: w.color, boxShadow: `0 0 12px ${w.color}` }} />
          Next · {w.name} · {w.distance?.toFixed(1)} ly
        </p>
      </motion.div>
    </div>
  );
}
