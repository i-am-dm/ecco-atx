import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import MapView from './components/MapView';
import Header from './components/Header';
import StoryPills from './components/StoryPills';
import MetricsBar from './components/MetricsBar';
import TimeSlider from './components/TimeSlider';
import HexDetailPanel from './components/HexDetailPanel';
import Legend from './components/Legend';
import Vignette from './components/Vignette';
import CinematicOpening, { chromeVariants } from './components/CinematicOpening';
import DemoMode from './components/DemoMode';
import { restoreFromUrl, useUrlSync } from './hooks/urlSync';

// Restore URL state before first render
restoreFromUrl();

export default function App() {
  const [chromeVisible, setChromeVisible] = useState(false);

  const handleOpeningComplete = useCallback(() => {
    setChromeVisible(true);
  }, []);

  // URL sync
  useUrlSync();

  return (
    <div className="w-screen h-screen bg-ecco-base text-ecco-text-primary font-ui relative overflow-hidden">
      {/* Map always renders (cinematic controls its initial viewState) */}
      <MapView />
      <Vignette />

      {/* Cinematic opening sequence */}
      <CinematicOpening onComplete={handleOpeningComplete} />

      {/* Chrome: staggered reveal after cinematic completes */}
      {chromeVisible && (
        <>
          <motion.div {...chromeVariants.header}>
            <Header />
          </motion.div>
          <motion.div {...chromeVariants.storyPills}>
            <StoryPills />
          </motion.div>
          <motion.div {...chromeVariants.metricsBar}>
            <MetricsBar />
          </motion.div>
          <motion.div {...chromeVariants.timeSlider}>
            <TimeSlider />
          </motion.div>
          <motion.div {...chromeVariants.legend}>
            <Legend />
          </motion.div>
          <HexDetailPanel />
        </>
      )}

      {/* Demo mode overlay */}
      <DemoMode />
    </div>
  );
}
