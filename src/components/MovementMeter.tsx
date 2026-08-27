import { useApp } from '../context/AppContext';
import { TrendingUp } from 'lucide-react';
import { useMemo } from 'react';

function getLevel(v: number): { label: string; color: string } {
  if (v < 0.3) return { label: 'LOW', color: 'var(--green)' };
  if (v < 0.65) return { label: 'MEDIUM', color: 'var(--yellow)' };
  return { label: 'HIGH', color: 'var(--red)' };
}

export default function MovementMeter() {
  const { detection, detectionHistory } = useApp();
  const movement = detection?.movement ?? 0;
  const { label, color } = getLevel(movement);

  const { avg, peak } = useMemo(() => {
    const vals = detectionHistory.map(d => d.movement);
    if (!vals.length) return { avg: 0, peak: 0 };
    return {
      avg: vals.reduce((a, b) => a + b, 0) / vals.length,
      peak: Math.max(...vals),
    };
  }, [detectionHistory]);

  return (
    <div className="card">
      <div className="card__header">
        <TrendingUp size={16} className="text-cyan" />
        <span className="card__title">Movement Level</span>
        <span className="badge" style={{ color, borderColor: color }}>{label}</span>
      </div>

      <div className="movement-meter__value">{movement.toFixed(3)}</div>

      <div className="movement-meter__bar-wrap" role="progressbar" aria-valuenow={movement * 100} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="movement-meter__bar"
          style={{ width: `${Math.min(movement * 100, 100)}%`, background: color }}
        />
      </div>

      <div className="movement-meter__scale">
        <span>LOW</span><span>MEDIUM</span><span>HIGH</span>
      </div>

      <div className="movement-meter__stats">
        <div className="movement-stat">
          <span className="label">Current</span>
          <span className="value">{movement.toFixed(3)}</span>
        </div>
        <div className="movement-stat">
          <span className="label">Average</span>
          <span className="value">{avg.toFixed(3)}</span>
        </div>
        <div className="movement-stat">
          <span className="label">Peak</span>
          <span className="value">{peak.toFixed(3)}</span>
        </div>
      </div>
    </div>
  );
}
