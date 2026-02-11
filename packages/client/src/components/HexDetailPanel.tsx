import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMapStore } from '../stores/mapStore';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

// Generate deterministic dummy data from hex string
function generateDetailData(hex: string) {
  const seed = hex.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const rng = (n: number) => ((seed * (n + 1) * 9301 + 49297) % 233280) / 233280;

  const totalEvents = Math.floor(rng(0) * 180) + 20;

  const categories = [
    { name: 'Street & Bridge', share: rng(1) },
    { name: 'Code Compliance', share: rng(2) },
    { name: 'Animal Services', share: rng(3) },
    { name: 'Parks & Rec', share: rng(4) },
    { name: 'Water Utility', share: rng(5) },
  ];
  const totalShare = categories.reduce((s, c) => s + c.share, 0);
  categories.forEach((c) => (c.share = c.share / totalShare));
  categories.sort((a, b) => b.share - a.share);

  const hasCrash = rng(6) > 0.4;
  const crashData = hasCrash
    ? {
        total: Math.floor(rng(7) * 30) + 5,
        fatal: rng(8) > 0.8 ? Math.floor(rng(9) * 3) + 1 : 0,
        severe: Math.floor(rng(10) * 8) + 1,
        minor: Math.floor(rng(11) * 15) + 3,
      }
    : null;

  // 30-day sparkline
  const sparkline = Array.from({ length: 30 }, (_, i) =>
    Math.floor(rng(i + 20) * totalEvents * 0.15) + 2,
  );

  return { totalEvents, categories, crashData, sparkline };
}

function AnimatedBar({ share, name, index }: { share: number; name: string; index: number }) {
  return (
    <motion.div
      className="flex items-center gap-2 w-full"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
    >
      <span className="font-ui text-ecco-text-primary flex-shrink-0" style={{ fontSize: 12, width: 100 }}>
        {name}
      </span>
      <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${share * 100}%` }}
          transition={{ delay: index * 0.08, duration: 0.5, ease: 'easeOut' }}
          style={{ background: `rgba(59, 130, 246, ${0.9 - index * 0.12})` }}
        />
      </div>
      <span className="font-data text-ecco-text-primary flex-shrink-0" style={{ fontSize: 11, width: 32, textAlign: 'right' }}>
        {Math.round(share * 100)}%
      </span>
    </motion.div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const w = 120;
  const h = 24;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`)
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="mt-1">
      <polyline
        points={points}
        fill="none"
        stroke="#3B82F6"
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HexDetailPanel() {
  const selectedHex = useMapStore((s) => s.selectedHex);
  const selectHex = useMapStore((s) => s.selectHex);

  const detail = useMemo(
    () => (selectedHex ? generateDetailData(selectedHex) : null),
    [selectedHex],
  );

  const animatedTotal = useAnimatedNumber(detail?.totalEvents ?? 0);

  return (
    <AnimatePresence>
      {selectedHex && detail && (
        <motion.div
          key="hex-detail"
          className="fixed top-0 right-0 z-45 glass-panel pointer-events-auto overflow-y-auto"
          style={{ width: 320, height: '100vh', padding: 24, zIndex: 45 }}
          initial={{ x: 340 }}
          animate={{ x: 0 }}
          exit={{ x: 340 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        >
          {/* Close button */}
          <button
            onClick={() => selectHex(null)}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-150"
            style={{ background: 'rgba(255,255,255,0.06)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1L11 11M1 11L11 1" stroke="rgba(249,250,251,0.5)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          {/* Hero count */}
          <div className="mt-4">
            <span className="font-data font-medium text-ecco-text-primary" style={{ fontSize: 32 }}>
              {animatedTotal.toLocaleString()}
            </span>
            <p
              className="font-ui font-medium mt-1"
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                color: 'rgba(249, 250, 251, 0.35)',
                letterSpacing: '0.08em',
              }}
            >
              Events in this area
            </p>
          </div>

          {/* Top Categories */}
          <div className="mt-6">
            <h3
              className="font-ui font-medium mb-3"
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                color: 'rgba(249, 250, 251, 0.35)',
                letterSpacing: '0.08em',
              }}
            >
              Top Categories
            </h3>
            <div className="flex flex-col gap-2">
              {detail.categories.map((cat, i) => (
                <AnimatedBar key={cat.name} share={cat.share} name={cat.name} index={i} />
              ))}
            </div>
          </div>

          {/* Crash Severity */}
          {detail.crashData && (
            <div className="mt-6">
              <h3
                className="font-ui font-medium mb-3"
                style={{
                  fontSize: 10,
                  textTransform: 'uppercase',
                  color: 'rgba(249, 250, 251, 0.35)',
                  letterSpacing: '0.08em',
                }}
              >
                Crash Severity
              </h3>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Minor', value: detail.crashData.minor, color: '#3B82F6' },
                  { label: 'Severe', value: detail.crashData.severe, color: '#F59E0B' },
                  { label: 'Fatal', value: detail.crashData.fatal, color: '#EF4444' },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.08, duration: 0.3 }}
                  >
                    <span className="font-ui flex-shrink-0" style={{ fontSize: 12, width: 100, color: item.color }}>
                      {item.label}
                    </span>
                    <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / detail.crashData!.total) * 100}%` }}
                        transition={{ delay: 0.4 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
                        style={{ background: item.color }}
                      />
                    </div>
                    <span className="font-data flex-shrink-0" style={{ fontSize: 11, width: 24, textAlign: 'right', color: item.color }}>
                      {item.value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* 30-day Sparkline */}
          <div className="mt-6">
            <h3
              className="font-ui font-medium mb-2"
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                color: 'rgba(249, 250, 251, 0.35)',
                letterSpacing: '0.08em',
              }}
            >
              30-Day Trend
            </h3>
            <Sparkline data={detail.sparkline} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
