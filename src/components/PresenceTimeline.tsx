import { useMemo } from 'react';
import { usePresenceHistory } from '../hooks/usePresenceHistory';

type SegState = 'PRESENT' | 'EMPTY' | 'MOVING';

interface Segment {
  state: SegState;
  width: number;
  start: string;
  end: string;
}

const SEG_CLASS: Record<SegState, string> = {
  PRESENT: 'presence-timeline__seg--present',
  EMPTY:   'presence-timeline__seg--empty',
  MOVING:  'presence-timeline__seg--moving',
};

export default function PresenceTimeline() {
  const { entries: e2, meta: m2 } = usePresenceHistory({ node_id: 2, limit: 100, source: 'memory' });
  const { entries: e3 }           = usePresenceHistory({ node_id: 3, limit: 100, source: 'memory' });

  const { segments2, segments3 } = useMemo(() => {
    function toSegments(entries: typeof e2): Segment[] {
      if (entries.length < 2) return [];
      const sorted = [...entries].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      );
      const t0   = new Date(sorted[0].timestamp).getTime();
      const tEnd = new Date(sorted[sorted.length - 1].timestamp).getTime();
      const total = tEnd - t0 || 1;
      return sorted.slice(0, -1).map((e, i) => ({
        state: e.state as SegState,
        start: e.timestamp,
        end:   sorted[i + 1].timestamp,
        width: ((new Date(sorted[i + 1].timestamp).getTime() - new Date(e.timestamp).getTime()) / total) * 100,
      }));
    }
    return { segments2: toSegments(e2), segments3: toSegments(e3) };
  }, [e2, e3]);

  const totalSamples = (m2?.count ?? 0);

  function Track({ segments, label }: { segments: Segment[]; label: string }) {
    if (!segments.length) return (
      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}: no data</div>
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="label">{label}</span>
        <div className="presence-timeline__track">
          {segments.map((seg, i) => (
            <div
              key={i}
              className={`presence-timeline__seg ${SEG_CLASS[seg.state]}`}
              style={{ width: `${Math.max(seg.width, 0.3)}%` }}
              title={`${seg.state} — ${new Date(seg.start).toLocaleTimeString()} → ${new Date(seg.end).toLocaleTimeString()}`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card__header">
        <span className="card__title">Presence Timeline</span>
        <span className="text-muted" style={{ fontSize: 12 }}>Last {totalSamples} samples</span>
      </div>

      {segments2.length === 0 && segments3.length === 0 ? (
        <div className="empty-state">No history yet</div>
      ) : (
        <div className="presence-timeline">
          <Track segments={segments2} label="Node 2" />
          <Track segments={segments3} label="Node 3" />

          <div className="presence-timeline__legend">
            <span className="legend-item"><span className="legend-dot legend-dot--present" />PRESENT</span>
            <span className="legend-item"><span className="legend-dot legend-dot--empty" />EMPTY</span>
            <span className="legend-item"><span className="legend-dot legend-dot--moving" />MOVING</span>
          </div>
        </div>
      )}
    </div>
  );
}
