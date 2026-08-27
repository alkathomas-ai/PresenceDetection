import { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { usePresenceHistory } from '../hooks/usePresenceHistory';

function getLevel(v: number): { label: string; color: string } {
  if (v < 0.15) return { label: 'LOW',    color: 'var(--green)' };
  if (v < 0.4)  return { label: 'MEDIUM', color: 'var(--yellow)' };
  return              { label: 'HIGH',   color: 'var(--red)' };
}

export default function MovementMeter() {
  // Poll both nodes, merge, keep last 50 samples
  const { entries: e2 } = usePresenceHistory({ node_id: 2, limit: 50, source: 'memory' });
  const { entries: e3 } = usePresenceHistory({ node_id: 3, limit: 50, source: 'memory' });

  const { motion, avg, peak, staticScore } = useMemo(() => {
    const all = [...e2, ...e3].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
    if (!all.length) return { motion: 0, avg: 0, peak: 0, staticScore: 0 };
    const motions = all.map(e => e.motion_score);
    const latest  = all[all.length - 1];
    return {
      motion:      latest.motion_score,
      staticScore: latest.static_score,
      avg:  motions.reduce((a, b) => a + b, 0) / motions.length,
      peak: Math.max(...motions),
    };
  }, [e2, e3]);

  const { label, color } = getLevel(motion);

  return (
    <div className="card">
      <div className="card__header">
        <TrendingUp size={16} className="text-cyan" />
        <span className="card__title">Movement Level</span>
        <span className="badge" style={{ color, borderColor: color }}>{label}</span>
      </div>

      <div className="movement-meter__value">{motion.toFixed(3)}</div>

      <div className="movement-meter__bar-wrap" role="progressbar" aria-valuenow={motion * 100} aria-valuemin={0} aria-valuemax={100}>
        <div className="movement-meter__bar" style={{ width: `${Math.min(motion * 100, 100)}%`, background: color }} />
      </div>

      <div className="movement-meter__scale">
        <span>LOW</span><span>MEDIUM</span><span>HIGH</span>
      </div>

      <div className="movement-meter__stats">
        <div className="movement-stat">
          <span className="label">Motion Score</span>
          <span className="value">{motion.toFixed(3)}</span>
        </div>
        <div className="movement-stat">
          <span className="label">Static Score</span>
          <span className="value">{staticScore.toFixed(3)}</span>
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
