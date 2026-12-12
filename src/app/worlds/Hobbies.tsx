import { portfolioData } from '../data';
import { Reveal, WorldBody } from '../journey/ui';

// Each hobby is one of the small moons circling the gas giant in the 3D scene.
export function Hobbies() {
  const { hobbies } = portfolioData;
  return (
    <WorldBody index={3} side="left" kicker={hobbies.kicker} title={<>Planets I love <em>visiting</em></>}>
      <Reveal>
        <p className="text-lg text-white/75">{hobbies.subtitle} Seven of them circle this giant, one moon each.</p>
      </Reveal>
      <ul className="mt-10 border-t border-white/10">
        {hobbies.items.map((h: any, i: number) => (
          <Reveal key={h.title} delay={i * 0.05}>
            <li className="row">
              <span className="row-moon" style={{ background: h.color, boxShadow: `0 0 18px -2px ${h.color}` }} />
              <h.icon size={20} strokeWidth={1.5} className="text-white/70 shrink-0" />
              <span className="font-display text-2xl md:text-3xl leading-none">{h.title}</span>
              <span className="hud-label ml-auto text-right hidden sm:block">{h.description}</span>
            </li>
          </Reveal>
        ))}
      </ul>
    </WorldBody>
  );
}
