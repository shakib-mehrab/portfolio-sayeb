import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { portfolioData } from '../data';
import { flyTo } from '../journey/store';
import { Reveal, WorldBody } from '../journey/ui';

export function Contact() {
  const { contact } = portfolioData;
  return (
    <WorldBody index={6} side="right" kicker={contact.kicker} title={<>Send <em>a signal</em></>}>
      <Reveal>
        <div className="flex items-center gap-5">
          <img src={contact.profileImageUrl} alt={contact.profileImageAlt} className="w-20 h-20 rounded-full object-cover border border-white/15" loading="lazy" />
          <p className="text-lg text-white/80 leading-relaxed">{contact.intro}</p>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <ul className="mt-10 border-t border-white/10">
          {contact.socialLinks.map((s: any) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="row channel sp-focus">
                <s.icon size={18} strokeWidth={1.5} className="text-white/70 shrink-0" />
                <span className="font-display text-2xl md:text-3xl leading-none">{s.label}</span>
                <span className="hud-label ml-auto truncate">{s.username}</span>
                <ArrowUpRight size={16} className="channel-arrow shrink-0" />
              </a>
            </li>
          ))}
          {contact.email && (
            <li>
              <a href={`mailto:${contact.email}`} className="row channel sp-focus">
                <Mail size={18} strokeWidth={1.5} className="text-white/70 shrink-0" />
                <span className="font-display text-2xl md:text-3xl leading-none">Email</span>
                <span className="hud-label ml-auto truncate">{contact.email}</span>
                <ArrowUpRight size={16} className="channel-arrow shrink-0" />
              </a>
            </li>
          )}
        </ul>
      </Reveal>
      <Reveal>
        <p className="font-display italic text-[clamp(2rem,4vw,3rem)] leading-[1.05] mt-20">{contact.closing}</p>
        <button onClick={() => flyTo('home')} className="btn-line sp-focus mt-8">
          <ArrowUp size={16} /> Fly back to home base
        </button>
        <p className="hud-label mt-16 leading-relaxed">{contact.footer}</p>
      </Reveal>
    </WorldBody>
  );
}
