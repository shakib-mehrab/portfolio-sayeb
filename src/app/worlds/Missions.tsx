import { portfolioData } from '../data';
import { Reveal, WorldBody } from '../journey/ui';

// The bucket list as a launch board, under the aurora galaxy.
export function Missions() {
  const { missions } = portfolioData;
  const places = [...missions.landmarks, ...missions.landmarks];
  return (
    <WorldBody index={5} side="left" kicker={missions.kicker} title={<>Missions <em>awaiting launch</em></>}>
      <Reveal>
        <p className="text-lg text-white/75">{missions.subtitle}</p>
      </Reveal>
      <ul className="mt-10 border-t border-white/10">
        {missions.items.map((m: any, i: number) => (
          <Reveal key={m.title} delay={i * 0.05}>
            <li className="row">
              <span className="hud-label tabular-nums w-10 shrink-0">M-{String(i + 1).padStart(2, '0')}</span>
              <m.icon size={20} strokeWidth={1.4} className="text-[#6ee7b7] shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-2xl md:text-3xl leading-none">{m.title}</p>
                <p className="text-white/60 text-sm mt-1.5">{m.description}</p>
              </div>
              <span className="hud-label ml-auto hidden sm:flex items-center gap-2 shrink-0">
                <span className="hud-dot animate-pulse bg-[#6ee7b7]" />
                Pending
              </span>
            </li>
          </Reveal>
        ))}
      </ul>
      <div className="mt-14 overflow-hidden" aria-label="Places on the list">
        <div className="marquee flex w-max gap-8">
          {places.map((p: string, i: number) => (
            <span key={i} className="font-display italic text-3xl text-white/70 flex items-center gap-8 whitespace-nowrap">
              {p}
              <span className="w-1.5 h-1.5 rounded-full bg-[#6ee7b7]" />
            </span>
          ))}
        </div>
      </div>
    </WorldBody>
  );
}
