import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data';

// The fixed 3D universe behind the whole page. Three.js loads after the text, so the page is
// readable at once and the universe fades in when its first frame is drawn.
export function Universe() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    import('./engine')
      .then(({ startUniverse }) => {
        if (cancelled || !ref.current) return;
        stop = startUniverse(ref.current, {
          hobbyColors: portfolioData.hobbies.items.map((h: any) => h.color),
          onReady: () => setReady(true),
        });
      })
      .catch((e) => console.warn('Universe unavailable', e));
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="fixed inset-0 z-0 w-full h-full pointer-events-none transition-opacity duration-[1500ms]"
      style={{ opacity: ready ? 1 : 0, background: '#04040a' }}
    />
  );
}
