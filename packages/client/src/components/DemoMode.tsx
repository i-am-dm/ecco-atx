import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMapStore } from '../stores/mapStore';
import { useLayerStore } from '../stores/layerStore';
import { useTimeStore } from '../stores/timeStore';
import type { LayerVisibility } from '@ecco/shared';

interface DemoStep {
  id: string;
  duration: number;
  camera: { longitude: number; latitude: number; zoom: number; pitch: number; bearing: number };
  layers: LayerVisibility;
  title: string;
  insight: string;
  orbit?: boolean;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'big-picture',
    duration: 15000,
    camera: { longitude: -97.7431, latitude: 30.2672, zoom: 11, pitch: 45, bearing: 0 },
    layers: { sr311: true, crash: true, fire: true },
    title: 'The Big Picture',
    insight: 'ECCO ATX integrates 15,000+ urban data points across Austin',
    orbit: true,
  },
  {
    id: '311-hotspots',
    duration: 20000,
    camera: { longitude: -97.70, latitude: 30.26, zoom: 14, pitch: 60, bearing: 15 },
    layers: { sr311: true, crash: false, fire: false },
    title: '311 Hotspots',
    insight: '311 call density reveals neighborhood-level service demands',
  },
  {
    id: 'safety-corridors',
    duration: 20000,
    camera: { longitude: -97.74, latitude: 30.27, zoom: 13.5, pitch: 50, bearing: -45 },
    layers: { sr311: false, crash: true, fire: true },
    title: 'Safety Corridors',
    insight: 'Crash severity clustering identifies high-risk corridors',
  },
  {
    id: 'correlation',
    duration: 20000,
    camera: { longitude: -97.7431, latitude: 30.2672, zoom: 12, pitch: 50, bearing: 0 },
    layers: { sr311: true, crash: true, fire: true },
    title: 'Correlation',
    insight: 'Multi-layer analysis reveals hidden correlations',
  },
  {
    id: 'platform-power',
    duration: 15000,
    camera: { longitude: -97.7431, latitude: 30.2672, zoom: 11.5, pitch: 45, bearing: 0 },
    layers: { sr311: true, crash: true, fire: true },
    title: 'Platform Power',
    insight: 'ECCO ATX: Turning urban data into actionable intelligence',
    orbit: true,
  },
];

const TOTAL_DURATION = DEMO_STEPS.reduce((sum, s) => sum + s.duration, 0);

export default function DemoMode() {
  const demoMode = useTimeStore((s) => s.demoMode);
  const setDemoMode = useTimeStore((s) => s.setDemoMode);
  const flyTo = useMapStore((s) => s.flyTo);
  const saveViewState = useMapStore((s) => s.saveViewState);
  const restoreViewState = useMapStore((s) => s.restoreViewState);
  const setVisibility = useLayerStore((s) => s.setVisibility);
  const saveVisibility = useLayerStore((s) => s.saveVisibility);
  const restoreVisibility = useLayerStore((s) => s.restoreVisibility);

  const [elapsed, setElapsed] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const orbitRef = useRef<number>();
  const startedRef = useRef(false);

  const exit = useCallback(() => {
    setDemoMode(false);
    setElapsed(0);
    setStepIndex(0);
    startedRef.current = false;
    restoreViewState();
    restoreVisibility();
    if (orbitRef.current) cancelAnimationFrame(orbitRef.current);
  }, [setDemoMode, restoreViewState, restoreVisibility]);

  // Save state on demo start
  useEffect(() => {
    if (demoMode && !startedRef.current) {
      startedRef.current = true;
      saveViewState();
      saveVisibility();
    }
  }, [demoMode, saveViewState, saveVisibility]);

  // Keyboard: D to toggle, Escape to exit
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && demoMode) {
        exit();
        return;
      }
      if ((e.key === 'd' || e.key === 'D') && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as HTMLElement).tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (!demoMode) setDemoMode(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [demoMode, exit, setDemoMode]);

  // Timer tick (100ms intervals)
  useEffect(() => {
    if (!demoMode) return;
    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 100;
        if (next >= TOTAL_DURATION) {
          exit();
          return 0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [demoMode, exit]);

  // Determine current step from elapsed time
  useEffect(() => {
    if (!demoMode) return;
    let acc = 0;
    for (let i = 0; i < DEMO_STEPS.length; i++) {
      if (elapsed >= acc && elapsed < acc + DEMO_STEPS[i].duration) {
        if (i !== stepIndex) {
          setStepIndex(i);
          const step = DEMO_STEPS[i];
          setVisibility(step.layers);
          flyTo({ ...step.camera, transitionDuration: 2500 });
        }
        break;
      }
      acc += DEMO_STEPS[i].duration;
    }
  }, [elapsed, demoMode, stepIndex, flyTo, setVisibility]);

  // Trigger first step on start
  useEffect(() => {
    if (demoMode && elapsed < 200 && startedRef.current) {
      const step = DEMO_STEPS[0];
      setVisibility(step.layers);
      flyTo({ ...step.camera, transitionDuration: 2000 });
    }
  }, [demoMode, elapsed, flyTo, setVisibility]);

  // Slow orbit for orbit steps (~15 degrees over the step duration)
  useEffect(() => {
    if (!demoMode) return;
    const step = DEMO_STEPS[stepIndex];
    if (!step.orbit) return;

    const baseBearing = step.camera.bearing;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      // ~15 degrees over the step duration
      const degreesPerMs = 15 / step.duration;
      const newBearing = baseBearing + degreesPerMs * (elapsed % step.duration);
      useMapStore.getState().setViewState({ bearing: newBearing });
      orbitRef.current = requestAnimationFrame(tick);
    };

    // Use a slower interval to avoid fighting flyTo transitions
    const orbitInterval = setInterval(() => {
      const stepStart = DEMO_STEPS.slice(0, stepIndex).reduce((s, st) => s + st.duration, 0);
      const stepElapsed = elapsed - stepStart;
      const degreesPerMs = 15 / step.duration;
      const newBearing = baseBearing + degreesPerMs * stepElapsed;
      useMapStore.getState().setViewState({ bearing: newBearing });
    }, 50);

    return () => {
      clearInterval(orbitInterval);
      if (orbitRef.current) cancelAnimationFrame(orbitRef.current);
    };
  }, [demoMode, stepIndex, elapsed]);

  if (!demoMode) return null;

  const progress = (elapsed / TOTAL_DURATION) * 100;
  const currentStep = DEMO_STEPS[stepIndex];

  return (
    <>
      {/* Insight card - slides in from right */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.id}
          className="fixed z-[70] glass-panel"
          style={{
            top: '50%',
            right: 32,
            transform: 'translateY(-50%)',
            maxWidth: 340,
            width: '30vw',
            minWidth: 260,
            padding: '24px 28px',
          }}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Step title */}
          <h3
            className="font-brand font-bold"
            style={{
              fontSize: 16,
              letterSpacing: '0.04em',
              color: '#3B82F6',
              marginBottom: 8,
            }}
          >
            {currentStep.title}
          </h3>
          {/* Insight body */}
          <p
            className="font-ui"
            style={{
              fontSize: 14,
              color: 'rgba(249, 250, 251, 0.75)',
              lineHeight: 1.6,
            }}
          >
            {currentStep.insight}
          </p>
          {/* Step indicator dots */}
          <div className="flex gap-1.5 mt-4">
            {DEMO_STEPS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: i === stepIndex ? '#3B82F6' : 'rgba(255, 255, 255, 0.15)',
                  transition: 'background 300ms ease',
                }}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Progress bar at very bottom */}
      <div className="fixed z-[70] bottom-0 left-0 right-0" style={{ height: 2 }}>
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
            boxShadow: '0 0 8px rgba(59, 130, 246, 0.4)',
            transition: 'width 100ms linear',
          }}
        />
      </div>

      {/* Exit button */}
      <motion.button
        className="fixed z-[70] font-ui font-medium"
        style={{
          top: 16,
          right: 16,
          fontSize: 11,
          padding: '6px 14px',
          borderRadius: 8,
          border: '1px solid rgba(255, 255, 255, 0.15)',
          background: 'rgba(17, 24, 39, 0.8)',
          backdropFilter: 'blur(12px)',
          color: 'rgba(255, 255, 255, 0.6)',
          cursor: 'pointer',
        }}
        onClick={exit}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileHover={{ background: 'rgba(17, 24, 39, 0.95)', color: 'rgba(255, 255, 255, 0.9)' }}
      >
        Exit Demo · ESC
      </motion.button>
    </>
  );
}
