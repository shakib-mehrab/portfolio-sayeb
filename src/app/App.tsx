import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { HUD } from './journey/HUD';
import { Transit } from './journey/ui';
import { pointer, startJourneyTracking } from './journey/store';
import { Universe } from './universe/Universe';
import { Launch } from './worlds/Launch';
import { About } from './worlds/About';
import { Projects } from './worlds/Projects';
import { Hobbies } from './worlds/Hobbies';
import { Dreams } from './worlds/Dreams';
import { Missions } from './worlds/Missions';
import { Contact } from './worlds/Contact';

// Mouse position on desktop, phone tilt on Android, both mapped to -1..1 for parallax.
function usePointerParallax() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x.set((e.clientX / window.innerWidth) * 2 - 1);
      pointer.y.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointer.x.set(Math.max(-1, Math.min(1, e.gamma / 30)));
      pointer.y.set(Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);
}

export default function App() {
  usePointerParallax();
  useEffect(() => startJourneyTracking(), []);

  return (
    <MotionConfig reducedMotion="user">
      <Universe />
      <HUD />
      <main className="relative z-10 w-full" style={{ overflowX: 'clip' }}>
        <Launch />
        <Transit to={1} line={<>Every explorer starts with <em>a question.</em></>} />
        <About />
        <Transit to={2} line={<>Some questions turn into things <em>you can hold.</em></>} />
        <Projects />
        <Transit to={3} line={<>Between the big things, <em>small worlds</em> keep him curious.</>} />
        <Hobbies />
        <Transit to={4} line={<>Further out, where the maps are <em>still blank.</em></>} />
        <Dreams />
        <Transit to={5} line={<>A list of places nobody has <em>crossed off yet.</em></>} />
        <Missions />
        <Transit to={6} line={<>Every journey ends with <em>a signal home.</em></>} />
        <Contact />
      </main>
    </MotionConfig>
  );
}
