import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMapStore } from '../stores/mapStore';

type Phase = 'brand' | 'map' | 'chrome' | 'done';

interface Props {
  onComplete: () => void;
}

export default function CinematicOpening({ onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('brand');
  const flyTo = useMapStore((s) => s.flyTo);

  useEffect(() => {
    // Phase 1 -> Phase 2 at 1.5s: brand fades, camera swoops
    const t1 = setTimeout(() => {
      setPhase('map');
      flyTo({
        longitude: -97.7431,
        latitude: 30.2672,
        zoom: 13.5,
        pitch: 55,
        bearing: -20,
        transitionDuration: 3000,
      });
    }, 1500);

    // Phase 2 -> Phase 3 at 4s: chrome unfurls
    const t2 = setTimeout(() => setPhase('chrome'), 4000);

    // Phase 3 complete at 5.5s
    const t3 = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 5500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [flyTo, onComplete]);

  if (phase === 'done') return null;

  return (
    <AnimatePresence>
      <>
        {/* Phase 1: Brand reveal overlay */}
        {phase === 'brand' && (
            <motion.div
              key="brand-overlay"
              className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
              style={{ background: '#0A0E17' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            >
              {/* Brand name */}
              <motion.h1
                className="font-brand font-bold text-ecco-text-primary select-none"
                style={{ fontSize: 28, letterSpacing: '0.12em', textTransform: 'uppercase' }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                ECCO ATX
              </motion.h1>

              {/* Tagline */}
              <motion.p
                className="font-ui mt-2"
                style={{ fontSize: 14, color: 'rgba(249, 250, 251, 0.4)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4, ease: 'easeOut' }}
              >
                Urban Intelligence Platform
              </motion.p>

              {/* Horizontal line draws from center outward */}
              <motion.div
                className="mt-6"
                style={{
                  height: 1,
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.4) 30%, rgba(59, 130, 246, 0.4) 70%, transparent 100%)',
                }}
                initial={{ width: 0 }}
                animate={{ width: 160 }}
                transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
              />
            </motion.div>
          )}

          {/* Phase 2: Map emergence - dark overlay fading out to reveal map beneath */}
          {phase === 'map' && (
            <motion.div
              key="map-fade"
              className="fixed inset-0 z-[190] pointer-events-none"
              style={{ background: '#0A0E17' }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            />
          )}
        </>
    </AnimatePresence>
  );
}

// Expose the Phase type for App.tsx to use
export type { Phase };

// Chrome unfurl animation config
const EXPO_EASE = [0.22, 1, 0.36, 1];

export const chromeVariants = {
  header: {
    initial: { opacity: 0, y: -56 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0, duration: 0.4, ease: EXPO_EASE },
  },
  storyPills: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { delay: 0.12, duration: 0.4, ease: EXPO_EASE },
  },
  metricsBar: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { delay: 0.24, duration: 0.4, ease: EXPO_EASE },
  },
  timeSlider: {
    initial: { opacity: 0, y: 48 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.36, duration: 0.4, ease: EXPO_EASE },
  },
  legend: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { delay: 0.48, duration: 0.4, ease: EXPO_EASE },
  },
};
