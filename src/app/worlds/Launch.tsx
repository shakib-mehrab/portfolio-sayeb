import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { portfolioData } from '../data';
import { flyTo } from '../journey/store';

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 1.1, ease: [0.22, 1, 0.36, 1] as const },
});

// Home base. The home planet hangs in the upper half (drawn by the 3D universe); the name sits below it.
export function Launch() {
  const { hero } = portfolioData;
  return (
    <section id="home" data-world="home" className="relative min-h-[100svh] flex flex-col justify-end items-center text-center px-6 pb-24 md:pb-20">
      <motion.p {...rise(1.2)} className="hud-label">
        {hero.kicker}
      </motion.p>
      <h1 className="font-display mt-5">
        <motion.span {...rise(1.35)} className="block italic text-white/70 text-[clamp(1.5rem,3.4vw,2.4rem)] leading-none">
          {hero.firstLine}
        </motion.span>
        <motion.span {...rise(1.5)} className="block text-[clamp(5rem,15vw,10.5rem)] leading-[0.85] tracking-[-0.02em] text-[#f4f1ea]">
          {hero.secondLine}
        </motion.span>
      </h1>
      <motion.p {...rise(1.7)} className="mt-6 text-white/70 max-w-md leading-relaxed">
        {hero.roles.join(' · ')}<br />{hero.classLabel}, {hero.schoolName}
      </motion.p>
      <motion.div {...rise(1.85)} className="mt-9 flex flex-col items-center gap-6">
        <button onClick={() => flyTo('about')} className="btn-line sp-focus">
          Begin the journey <ArrowDown size={16} />
        </button>
        <div className="flex gap-1">
          {hero.socialLinks.map((s: any) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="icon-btn sp-focus">
              <s.icon size={16} strokeWidth={1.6} />
            </a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
