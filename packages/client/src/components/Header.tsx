import { useTimeStore } from '../stores/timeStore';

export default function Header() {
  const setDemoMode = useTimeStore((s) => s.setDemoMode);
  const demoMode = useTimeStore((s) => s.demoMode);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6"
      style={{
        height: 56,
        background: 'rgba(17, 24, 39, 0.6)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      {/* Left: Brand */}
      <span
        className="font-brand font-bold text-ecco-text-primary select-none"
        style={{ fontSize: 18, letterSpacing: '0.12em', textTransform: 'uppercase' }}
      >
        ECCO ATX
      </span>

      {/* Right: Live dot + Play Demo */}
      <div className="flex items-center gap-4">
        {/* Live indicator with ring animation */}
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            {/* Expanding ring */}
            <span
              className="absolute inline-flex h-full w-full rounded-full bg-ecco-success live-ring"
            />
            {/* Pulse opacity/scale */}
            <span
              className="absolute inline-flex h-full w-full rounded-full bg-ecco-success"
              style={{
                animation: 'live-pulse 2s ease-in-out infinite',
              }}
            />
            {/* Solid core */}
            <span className="relative inline-flex rounded-full h-2 w-2 bg-ecco-success" />
          </span>
          <span
            className="font-ui font-medium"
            style={{
              fontSize: 10,
              textTransform: 'uppercase',
              color: '#10B981',
              opacity: 0.6,
              letterSpacing: '0.06em',
            }}
          >
            LIVE
          </span>
        </div>

        {/* Play Demo button */}
        <button
          onClick={() => setDemoMode(!demoMode)}
          className="font-ui font-medium transition-colors duration-150"
          style={{
            fontSize: 12,
            padding: '6px 16px',
            borderRadius: 8,
            border: '1px solid rgba(59, 130, 246, 0.5)',
            background: demoMode ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
            color: '#3B82F6',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)');
          }}
          onMouseLeave={(e) => {
            (e.currentTarget.style.background = demoMode ? 'rgba(59, 130, 246, 0.15)' : 'transparent');
          }}
        >
          {demoMode ? 'Stop Demo' : 'Play Demo'}
        </button>
      </div>

      {/* Keyframe for live pulse */}
      <style>{`
        @keyframes live-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.5); }
        }
      `}</style>
    </header>
  );
}
