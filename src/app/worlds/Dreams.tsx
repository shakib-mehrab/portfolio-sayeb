import { portfolioData } from '../data';
import { Reveal, WorldBody } from '../journey/ui';

// Future careers as stages on one trajectory, inside the dream nebula.
export function Dreams() {
  const { dreams } = portfolioData;
  return (
    <WorldBody index={4} side="right" kicker={dreams.kicker} title={<>Where my rocket <em>is headed</em></>}>
      <Reveal>
        <figure>
          <img src={dreams.image} alt={dreams.imageAlt} className="w-full aspect-[4/3] object-cover rounded-xl" loading="lazy" />
          <figcaption className="font-display italic text-xl mt-4 text-white/80">{dreams.imageCaption}</figcaption>
        </figure>
      </Reveal>
      <ol className="mt-14 relative">
        <span aria-hidden className="absolute left-[19px] top-3 bottom-3 border-l border-dashed border-white/25" />
        {dreams.items.map((d: any, i: number) => (
          <Reveal key={d.title} delay={i * 0.08}>
            <li className="relative flex gap-6 pb-12 last:pb-0">
              <span className="relative z-10 shrink-0 w-10 h-10 rounded-full grid place-items-center bg-[#05050a] border" style={{ borderColor: d.color, color: d.color }}>
                <d.icon size={17} strokeWidth={1.6} />
              </span>
              <div>
                <p className="hud-label">Stage {String(i + 1).padStart(2, '0')}</p>
                <h3 className="font-display text-3xl md:text-4xl mt-1">{d.title}</h3>
                <p className="text-white/70 mt-2 leading-relaxed">{d.description}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
      <Reveal>
        <p className="font-display italic text-2xl text-white/80 mt-14">{dreams.subtitle}</p>
      </Reveal>
    </WorldBody>
  );
}
