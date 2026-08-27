import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatTime } from '../services/utils';

const FILTERS = ['Today', 'Last 24h', 'Last 7d'] as const;

export default function History() {
  const { detectionHistory } = useApp();
  const [filter, setFilter] = useState<typeof FILTERS[number]>('Today');

  return (
    <div className="page">
      <div className="history__filters">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`window-btn ${filter === f ? 'window-btn--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card__header"><span className="card__title">Detection Log</span></div>
        {detectionHistory.length === 0 ? (
          <div className="empty-state">No detection history yet. Data will appear once the ESP32 begins streaming.</div>
        ) : (
          <table className="history-table" aria-label="Detection history">
            <thead>
              <tr>
                <th>Time</th>
                <th>Presence</th>
                <th>AI Prediction</th>
                <th>Confidence</th>
                <th>Movement</th>
                <th>Device</th>
              </tr>
            </thead>
            <tbody>
              {detectionHistory.map((d, i) => (
                <tr key={i}>
                  <td className="text-muted">{formatTime(d.timestamp)}</td>
                  <td className={d.presence === 'PRESENT' ? 'text-green' : 'text-muted'}>{d.presence}</td>
                  <td className={d.ai_presence === 'PRESENT' ? 'text-purple' : 'text-muted'}>{d.ai_presence ?? '—'}</td>
                  <td>{d.ai_confidence !== undefined ? `${d.ai_confidence}%` : '—'}</td>
                  <td>{d.movement.toFixed(3)}</td>
                  <td className="text-muted">{d.device}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
