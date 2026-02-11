import { useEffect, useRef } from 'react';
import { useTimeStore } from '../stores/timeStore';

const MS_PER_DAY = 86400000;

export function useTimePlayback() {
  const isPlaying = useTimeStore((s) => s.isPlaying);
  const speed = useTimeStore((s) => s.speed);
  const from = useTimeStore((s) => s.from);
  const to = useTimeStore((s) => s.to);
  const setCurrent = useTimeStore((s) => s.setCurrent);

  const lastFrameRef = useRef<number>(0);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (!isPlaying) return;

    const fromMs = new Date(from).getTime();
    const toMs = new Date(to).getTime();
    if (toMs <= fromMs) return;

    const tick = (now: number) => {
      if (lastFrameRef.current === 0) {
        lastFrameRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const dt = now - lastFrameRef.current;
      lastFrameRef.current = now;

      // Advance: ~5 days/sec at 1x speed (slower so per-period changes are visible)
      // 5 days/sec * speed multiplier, scaled to frame dt
      const DAYS_PER_SEC = 5;
      const advance = (dt / 1000) * speed * DAYS_PER_SEC * MS_PER_DAY;

      const currentMs = new Date(useTimeStore.getState().current).getTime();
      let nextMs = currentMs + advance;

      // Loop back to start
      if (nextMs > toMs) {
        nextMs = fromMs;
      }

      setCurrent(new Date(nextMs).toISOString().split('T')[0]);
      rafRef.current = requestAnimationFrame(tick);
    };

    lastFrameRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = 0;
    };
  }, [isPlaying, speed, from, to, setCurrent]);
}
