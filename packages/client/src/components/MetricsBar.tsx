import { useHexagonData } from '../hooks/useHexagonData';
import { useFireData } from '../hooks/useFireData';
import { useTimeStore } from '../stores/timeStore';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

function MetricCard({ value, label }: { value: number; label: string }) {
  const animated = useAnimatedNumber(value);

  return (
    <div className="flex flex-col items-center">
      <span
        className="font-data font-medium text-ecco-text-primary"
        style={{ fontSize: 22 }}
      >
        {animated.toLocaleString()}
      </span>
      <span
        className="font-ui font-medium"
        style={{
          fontSize: 10,
          textTransform: 'uppercase',
          color: 'rgba(249, 250, 251, 0.35)',
          letterSpacing: '0.08em',
        }}
      >
        {label}
      </span>
    </div>
  );
}

const ROLLING_WINDOW_DAYS = 30;

function rollingFrom(current: string, days: number): string {
  const d = new Date(current);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

export default function MetricsBar() {
  const { current } = useTimeStore();
  const windowFrom = rollingFrom(current, ROLLING_WINDOW_DAYS);
  const { data: sr311Data } = useHexagonData('sr311', windowFrom, current);
  const { data: crashData } = useHexagonData('crash', windowFrom, current);
  const { data: fireData } = useFireData();

  const sr311Count = sr311Data.reduce((sum, d) => sum + d.count, 0);
  const crashCount = crashData.reduce((sum, d) => sum + d.count, 0);
  const fireCount = fireData.filter((f) => f.status === 'ACTIVE').length;

  return (
    <div
      className="fixed z-40 pointer-events-auto glass-panel flex items-center gap-6"
      style={{ top: 72, right: 24, padding: '12px 20px' }}
    >
      <MetricCard value={sr311Count} label="Total 311 Calls" />
      <MetricCard value={crashCount} label="Crashes" />
      <MetricCard value={fireCount} label="Active Fires" />
    </div>
  );
}
