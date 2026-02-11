import { useLayerStore } from '../stores/layerStore';
import { useMapStore } from '../stores/mapStore';
import type { StoryPillId } from '@ecco/shared';

const PILLS: { id: StoryPillId; label: string }[] = [
  { id: 'sr311', label: '311 Calls' },
  { id: 'crash', label: 'Crashes' },
  { id: 'fire', label: 'Fire' },
  { id: 'combined', label: 'Combined' },
];

const CAMERA_PRESETS: Record<StoryPillId, { zoom: number; pitch: number; bearing?: number }> = {
  sr311: { zoom: 12, pitch: 50 },
  crash: { zoom: 12.5, pitch: 55, bearing: -20 },
  fire: { zoom: 11, pitch: 40 },
  combined: { zoom: 11, pitch: 45, bearing: 0 },
};

export default function StoryPills() {
  const activePill = useLayerStore((s) => s.activePill);
  const setActivePill = useLayerStore((s) => s.setActivePill);
  const flyTo = useMapStore((s) => s.flyTo);

  const handleClick = (id: StoryPillId) => {
    setActivePill(id);
    flyTo(CAMERA_PRESETS[id]);
  };

  return (
    <div
      className="fixed left-1/2 z-40 flex items-center gap-2 pointer-events-auto"
      style={{ top: 72, transform: 'translateX(-50%)' }}
    >
      {PILLS.map(({ id, label }) => {
        const isActive = activePill === id;
        return (
          <button
            key={id}
            onClick={() => handleClick(id)}
            className="font-ui font-medium cursor-pointer select-none"
            style={{
              fontSize: 12,
              padding: '6px 16px',
              borderRadius: 20,
              border: isActive
                ? '1px solid rgba(59, 130, 246, 0.3)'
                : '1px solid rgba(255, 255, 255, 0.1)',
              background: isActive ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
              color: isActive ? '#3B82F6' : 'rgba(255, 255, 255, 0.5)',
              transition: 'all 150ms ease',
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
