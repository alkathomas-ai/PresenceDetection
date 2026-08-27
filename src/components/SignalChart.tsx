import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Activity, Pause, Play } from 'lucide-react';

const WINDOWS = [
  { label: '10s', seconds: 10 },
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '5m', seconds: 300 },
];

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function SignalChart() {
  const { signalHistory, isLive, setIsLive } = useApp();
  const [windowSec, setWindowSec] = useState(30);

  const data = useMemo(() => {
    const cutoff = Date.now() - windowSec * 1000;
    return signalHistory.filter(p => p.time >= cutoff);
  }, [signalHistory, windowSec]);

  const values = data.map(d => d.value);
  const min = values.length ? Math.min(...values).toFixed(3) : '—';
  const max = values.length ? Math.max(...values).toFixed(3) : '—';
  const avg = values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(3) : '—';
  const current = values.length ? values[values.length - 1].toFixed(3) : '—';

  return (
    <div className="card card--wide">
      <div className="card__header">
        <Activity size={16} className="text-cyan" />
        <span className="card__title">CSI Signal</span>
        <div className="signal-chart__stats">
          <span className="stat-chip">Now <strong>{current}</strong></span>
          <span className="stat-chip">Min <strong>{min}</strong></span>
          <span className="stat-chip">Max <strong>{max}</strong></span>
          <span className="stat-chip">Avg <strong>{avg}</strong></span>
        </div>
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
          <button
            className="icon-btn"
            onClick={() => setIsLive(!isLive)}
            aria-label={isLive ? 'Pause stream' : 'Resume stream'}
          >
            {isLive ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>

      <div className="signal-chart__chart">
        {data.length === 0 ? (
          <div className="empty-state">No signal data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={formatTime}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 1]}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6 }}
                labelFormatter={((ts: unknown) => typeof ts === 'number' ? formatTime(ts) : String(ts)) as (label: unknown) => string}
                formatter={((v: unknown) => [typeof v === 'number' ? v.toFixed(3) : String(v), 'Movement']) as (v: unknown) => [string, string]}
              />
              <ReferenceLine y={0.55} stroke="var(--yellow)" strokeDasharray="4 4" strokeOpacity={0.5} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--cyan)"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
