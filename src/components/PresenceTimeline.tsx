import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

interface Segment {
  state: 'PRESENT' | 'EMPTY';
  start: number;
  end: number;
  width: number;
}

export default function PresenceTimeline() {
  const { detectionHistory } = useApp();

  const segments = useMemo<Segment[]>(() => {
    if (detectionHistory.length < 2) return [];
    const sorted = [...detectionHistory].sort((a, b) => a.timestamp - b.timestamp);
    const total = sorted[sorted.length - 1].timestamp - sorted[0].timestamp || 1;
    const result: Segment[] = [];

    for (let i = 0; i < sorted.length - 1; i++) {
      const seg: Segment = {
        state: sorted[i].presence,
        start: sorted[i].timestamp,
        end: sorted[i + 1].timestamp,
        width: ((sorted[i + 1].timestamp - sorted[i].timestamp) / total) * 100,
      };
      result.push(seg);
    }
    return result;
  }, [detectionHistory]);

  return (
    <div className="card">
      <div className="card__header">
        <span className="card__title">Presence Timeline</span>
        <span className="text-muted" style={{ fontSize: 12 }}>Last {detectionHistory.length} samples</span>
      </div>

      {segments.length === 0 ? (
        <div className="empty-state">No history yet</div>
      ) : (
        <div className="presence-timeline">
          <div className="presence-timeline__track">
            {segments.map((seg, i) => (
              <div
                key={i}
                className={`presence-timeline__seg presence-timeline__seg--${seg.state.toLowerCase()}`}
                style={{ width: `${Math.max(seg.width, 0.5)}%` }}
                title={`${seg.state} — ${new Date(seg.start).toLocaleTimeString()}`}
              />
            ))}
          </div>
          <div className="presence-timeline__legend">
            <span className="legend-item"><span className="legend-dot legend-dot--present" />PRESENT</span>
            <span className="legend-item"><span className="legend-dot legend-dot--empty" />EMPTY</span>
          </div>
        </div>
      )}
    </div>
  );
}
