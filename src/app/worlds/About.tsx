import { portfolioData } from '../data';
import { Parallax, Reveal, WorldBody } from '../journey/ui';

export function About() {
  const { about } = portfolioData;
  return (
    <WorldBody index={1} side="left" kicker={about.kicker} title={<>Who is <em>the explorer?</em></>}>
      <Reveal>
        <div className="flex items-center gap-5">
          <img src={about.profileImageUrl} alt={about.profileImageAlt} className="w-20 h-20 rounded-full object-cover border border-white/15" loading="lazy" />
          <div>
            <p className="font-display text-2xl md:text-3xl leading-tight">{about.name}</p>
            <p className="hud-label mt-1">
              {about.classLabel} · {about.schoolName}
            </p>
          </div>
        </div>
      </Reveal>
      {about.paragraphs.map((t: string, i: number) => (
        <Reveal key={i} delay={0.08 * (i + 1)}>
          <p className="mt-6 text-lg leading-relaxed text-white/75">{t}</p>
        </Reveal>
      ))}
      <Reveal delay={0.2}>
        <dl className="mt-10 grid grid-cols-3 border-y border-white/10">
          {about.facts.map((f: any) => (
            <div key={f.label} className="py-5 pr-3">
              <dd className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-none">{f.value}</dd>
              <dt className="hud-label mt-2">{f.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-6 font-display italic text-xl text-white/80">{about.traits.join(', ')}.</p>
      </Reveal>

      <div className="mt-20">
        <p className="hud-label">Explorer's log</p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          {about.log.map((item: any, i: number) => (
            <Parallax key={i} speed={i % 2 ? -0.12 : 0.1} className={i % 2 ? 'mt-10' : ''}>
              <figure>
                <img src={item.src} alt={item.caption} className="w-full aspect-[3/4] object-cover rounded-xl" loading="lazy" />
                <figcaption className="hud-label mt-3 flex justify-between">
                  <span>{item.caption}</span>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                </figcaption>
              </figure>
            </Parallax>
          ))}
        </div>
      </div>
    </WorldBody>
  );
}
