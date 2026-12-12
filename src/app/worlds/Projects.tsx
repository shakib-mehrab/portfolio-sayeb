import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, Download, Github, Globe } from 'lucide-react';
import { portfolioData } from '../data';
import { Reveal, WorldBody } from '../journey/ui';

// Screenshots slide sideways as you scroll past them, like a station passing the window.
function ScreenshotDrift({ shots, style }: { shots: any[]; style: 'phone' | 'poster' }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0.1, 0.9], [0, -travel]);

  useEffect(() => {
    const measure = () => {
      if (wrap.current && track.current) setTravel(Math.max(0, track.current.scrollWidth - wrap.current.clientWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div ref={wrap} className="mt-12 overflow-hidden">
      <motion.div ref={track} style={{ x }} className="flex gap-5 w-max pr-6">
        {shots.map((s, i) => (
          <figure key={s.label} className="shrink-0" style={{ marginTop: i % 2 ? 40 : 0 }}>
            <div className={style}>
              <img src={s.src} alt={s.alt} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <figcaption className="hud-label mt-3 text-center">{s.label}</figcaption>
          </figure>
        ))}
      </motion.div>
    </div>
  );
}

const linkIcon = (l: any) => (l.kind === 'web' ? <Globe size={16} /> : l.primary ? <Download size={16} /> : <Github size={16} />);

function App({ app, index }: { app: any; index: number }) {
  const accent = app.accent ?? '#fbbf24';
  return (
    <article className={index > 0 ? 'mt-28 pt-16 border-t border-white/10' : ''}>
      <Reveal>
        <p className="hud-label">App {String(index + 1).padStart(2, '0')}</p>
        <div className="flex items-center gap-5 mt-4">
          <img src={app.icon} alt="" className="w-16 h-16 rounded-[22%]" style={{ boxShadow: `0 0 50px -8px ${accent}` }} />
          <div>
            <h3 className="font-display text-4xl leading-none">{app.name}</h3>
            <p className="text-white/70 mt-1">{app.tagline}</p>
          </div>
        </div>
        <p className="mt-8 text-lg leading-relaxed text-white/75">{app.description}</p>
        <p className="hud-label mt-6">
          {app.role} · {app.teammate}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {app.links.map((l: any) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`${l.primary ? 'btn-fill' : 'btn-line'} sp-focus`}>
              {linkIcon(l)}
              {l.label}
              {!l.primary && <ArrowUpRight size={14} />}
            </a>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <dl className="mt-14 grid grid-cols-3 border-y border-white/10">
          {app.stats.map((s: any) => (
            <div key={s.label} className="py-5 pr-3">
              <dd className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-none" style={{ color: accent }}>
                {s.value}
              </dd>
              <dt className="hud-label mt-2">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal>
        <p className="hud-label mt-14">What I did</p>
        <ol className="mt-5 space-y-4">
          {app.myPart.map((t: string, i: number) => (
            <li key={i} className="flex gap-4 text-white/85 leading-relaxed">
              <span className="font-display italic text-xl leading-none pt-0.5" style={{ color: accent }}>
                {i + 1}.
              </span>
              {t}
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal>
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-4">
          {app.features.map((f: any) => (
            <li key={f.label} className="flex items-center gap-3 text-white/85">
              <f.icon size={18} strokeWidth={1.5} style={{ color: accent }} />
              {f.label}
            </li>
          ))}
        </ul>
      </Reveal>

      <ScreenshotDrift shots={app.screenshots} style={app.screenshotStyle ?? 'phone'} />
    </article>
  );
}

// Every app Sayeb has helped make, orbiting the Maker's Star.
export function Projects() {
  const { projects } = portfolioData;
  return (
    <WorldBody index={2} side="right" kicker={projects.kicker} title={<>Things <em>I've built</em></>}>
      <Reveal>
        <p className="text-lg text-white/75">{projects.subtitle}</p>
      </Reveal>
      <div className="mt-14">
        {projects.items.map((app: any, i: number) => (
          <App key={app.name} app={app} index={i} />
        ))}
      </div>
    </WorldBody>
  );
}
