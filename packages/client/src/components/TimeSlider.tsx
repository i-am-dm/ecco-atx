import { useCallback, useMemo } from 'react';
import { useTimeStore } from '../stores/timeStore';

function PlayPauseIcon({ isPlaying }: { isPlaying: boolean }) {
  if (isPlaying) {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <rect x="2" y="1" width="3" height="10" rx="0.5" fill="#3B82F6" />
        <rect x="7" y="1" width="3" height="10" rx="0.5" fill="#3B82F6" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2.5 1L10.5 6L2.5 11V1Z" fill="#3B82F6" />
    </svg>
  );
}

export default function TimeSlider() {
  const { from, to, current, isPlaying, speed, setCurrent, togglePlay, setSpeed } =
    useTimeStore();

  const fromMs = useMemo(() => new Date(from).getTime(), [from]);
  const toMs = useMemo(() => new Date(to).getTime(), [to]);
  const currentMs = useMemo(() => new Date(current).getTime(), [current]);

  const progress = toMs > fromMs ? ((currentMs - fromMs) / (toMs - fromMs)) * 100 : 0;

  const handleSliderChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value);
      const ms = fromMs + (val / 1000) * (toMs - fromMs);
      setCurrent(new Date(ms).toISOString().split('T')[0]);
    },
    [fromMs, toMs, setCurrent],
  );

  const sliderValue = toMs > fromMs ? ((currentMs - fromMs) / (toMs - fromMs)) * 1000 : 0;

  const formattedDate = new Date(current).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className={`fixed z-40 bottom-6 left-1/2 pointer-events-auto glass-panel flex items-center gap-4${isPlaying ? ' slider-playing' : ''}`}
      style={{
        transform: 'translateX(-50%)',
        maxWidth: 640,
        width: '90vw',
        padding: '10px 20px',
      }}
    >
      {/* Play/Pause */}
      <button
        onClick={togglePlay}
        className="flex items-center justify-center flex-shrink-0 transition-colors duration-150"
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.2)',
        }}
      >
        <PlayPauseIcon isPlaying={isPlaying} />
      </button>

      {/* Slider */}
      <div className="flex-1 relative flex items-center" style={{ minWidth: 0 }}>
        {/* Track background */}
        <div
          className="absolute w-full rounded-full"
          style={{ height: 2, background: 'rgba(255, 255, 255, 0.1)' }}
        />
        {/* Track fill */}
        <div
          className="absolute rounded-full"
          style={{
            height: 2,
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #1E3A5F, #3B82F6)',
          }}
        />
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(sliderValue)}
          onChange={handleSliderChange}
          className="w-full relative z-10"
          style={{ appearance: 'none', background: 'transparent', cursor: 'pointer' }}
        />
      </div>

      {/* Speed pills */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {([1, 2, 4] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            className="font-ui font-medium transition-all duration-150"
            style={{
              fontSize: 8,
              padding: '3px 8px',
              borderRadius: 12,
              border:
                speed === s
                  ? '1px solid rgba(59, 130, 246, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
              background: speed === s ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
              color: speed === s ? '#3B82F6' : 'rgba(255, 255, 255, 0.5)',
            }}
          >
            {s}x
          </button>
        ))}
      </div>

      {/* Date display */}
      <span
        className="font-data flex-shrink-0 text-ecco-text-primary"
        style={{ fontSize: 13 }}
      >
        {formattedDate}
      </span>

      {/* Custom slider styles */}
      <style>{`
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #3B82F6;
          box-shadow: 0 0 8px rgba(59, 130, 246, 0.4);
          cursor: pointer;
        }
        input[type="range"]::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #3B82F6;
          box-shadow: 0 0 8px rgba(59, 130, 246, 0.4);
          border: none;
          cursor: pointer;
        }
        input[type="range"]::-webkit-slider-runnable-track {
          height: 2px;
          background: transparent;
        }
        input[type="range"]::-moz-range-track {
          height: 2px;
          background: transparent;
        }
      `}</style>
    </div>
  );
}
