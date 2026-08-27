import { useApp } from '../context/AppContext';
import { BarChart2 } from 'lucide-react';

export default function SignalStatistics() {
  const { signalStats } = useApp();

  const stats = signalStats
    ? [
        { label: 'Mean', value: signalStats.mean.toFixed(3) },
        { label: 'Std Dev', value: signalStats.stddev.toFixed(3) },
        { label: 'Minimum', value: signalStats.min.toFixed(3) },
        { label: 'Maximum', value: signalStats.max.toFixed(3) },
        { label: 'Peak Freq', value: `${signalStats.peakFrequency} Hz` },
        { label: 'Samples/sec', value: signalStats.samplesPerSec.toString() },
      ]
    : [];

  return (
    <div className="card">
      <div className="card__header">
        <BarChart2 size={16} className="text-cyan" />
        <span className="card__title">Signal Statistics</span>
      </div>

      {stats.length === 0 ? (
        <div className="empty-state">—</div>
      ) : (
        <div className="signal-stats__grid">
          {stats.map(s => (
            <div key={s.label} className="signal-stat">
              <span className="label">{s.label}</span>
              <span className="value">{s.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
