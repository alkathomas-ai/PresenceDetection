import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { Activity } from 'lucide-react';
import { usePresenceHistory } from '../hooks/usePresenceHistory';

const WINDOWS = [
  { label: '30s', seconds: 30 },
  { label: '1m',  seconds: 60 },
  { label: '5m',  seconds: 300 },
];

const NODE_IDS = [2, 3] as const;
const NODE_COLORS: Record<number, string> = { 2: 'var(--cyan)', 3: 'var(--purple)' };

function fmt(ts: string) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function SignalChart() {
  const [windowSec, setWindowSec] = useState(60);
  const [metric, setMetric] = useState<'presence_score' | 'motion_score' | 'rssi'>('presence_score');

  const { entries: e2 } = usePresenceHistory({ node_id: 2, limit: 200, source: 'memory' });
  const { entries: e3 } = usePresenceHistory({ node_id: 3, limit: 200, source: 'memory' });

  const chartData = useMemo(() => {
    const cutoff = Date.now() - windowSec * 1000;

    // Build a time-keyed map merging both nodes
    const map = new Map<string, { time: string; n2?: number; n3?: number }>();

    for (const e of e2) {
      if (new Date(e.timestamp).getTime() < cutoff) continue;
      map.set(e.timestamp, { time: e.timestamp, n2: e[metric] });
    }
    for (const e of e3) {
      if (new Date(e.timestamp).getTime() < cutoff) continue;
      const existing = map.get(e.timestamp);
      if (existing) existing.n3 = e[metric];
      else map.set(e.timestamp, { time: e.timestamp, n3: e[metric] });
    }

    return [...map.values()].sort(
      (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
    );
  }, [e2, e3, windowSec, metric]);

  const latest2 = e2[e2.length - 1];
  const latest3 = e3[e3.length - 1];

  const METRIC_LABELS = { presence_score: 'Presence Score', motion_score: 'Motion Score', rssi: 'RSSI (dBm)' };

  return (
    <div className="card card--wide">
      <div className="card__header">
        <Activity size={16} className="text-cyan" />
        <span className="card__title">CSI Signal</span>

        {/* Metric selector */}
        <div className="signal-chart__controls">
          {(['presence_score', 'motion_score', 'rssi'] as const).map(m => (
            <button
              key={m}
              className={`window-btn ${metric === m ? 'window-btn--active' : ''}`}
              onClick={() => setMetric(m)}
            >
              {m === 'presence_score' ? 'Presence' : m === 'motion_score' ? 'Motion' : 'RSSI'}
            </button>
          ))}
        </div>

        {/* Window selector */}
        <div className="signal-chart__controls">
          {WINDOWS.map(w => (
            <button
              key={w.label}
              className={`window-btn ${windowSec === w.seconds ? 'window-btn--active' : ''}`}
              onClick={() => setWindowSec(w.seconds)}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live stat chips */}
      <div className="signal-chart__stats">
        {NODE_IDS.map(id => {
          const latest = id === 2 ? latest2 : latest3;
          return latest ? (
            <span key={id} className="stat-chip" style={{ borderColor: NODE_COLORS[id] }}>
              Node {id} &nbsp;
              <strong style={{ color: NODE_COLORS[id] }}>
                {latest[metric].toFixed(2)}{metric === 'rssi' ? ' dBm' : ''}
              </strong>
              &nbsp;· RSSI {latest.rssi.toFixed(1)} dBm · {latest.packet_rate.toFixed(1)} pkt/s
            </span>
          ) : null;
        })}
      </div>

      <div className="signal-chart__chart">
        {chartData.length === 0 ? (
          <div className="empty-state">No signal data in this window</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={fmt}
                tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
                tickLine={false} axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={metric === 'rssi' ? ['auto', 'auto'] : [0, 'auto']}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                tickLine={false} axisLine={false}
                tickFormatter={(v: number) => metric === 'rssi' ? `${v}` : v.toFixed(1)}
              />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}
                labelFormatter={(l: unknown) => typeof l === 'string' ? fmt(l) : String(l)}
                formatter={(v: unknown, name: unknown) => [
                  typeof v === 'number' ? `${v.toFixed(3)}${metric === 'rssi' ? ' dBm' : ''}` : '—',
                  String(name),
                ]}
              />
              <Legend
                formatter={(value) => value === 'n2' ? 'Node 2' : 'Node 3'}
                wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)' }}
              />
              <Line type="monotone" dataKey="n2" name="n2" stroke={NODE_COLORS[2]}
                strokeWidth={1.5} dot={false} isAnimationActive={false}
                connectNulls label={METRIC_LABELS[metric]}
              />
              <Line type="monotone" dataKey="n3" name="n3" stroke={NODE_COLORS[3]}
                strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
