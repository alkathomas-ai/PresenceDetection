import { useEffect, useState, useCallback } from 'react';
import { Server, Clock, Radio, RefreshCw } from 'lucide-react';
import type { BackendHealth } from '../types/Health';
import { getBackendHealth } from '../services/nodeApi';
import { formatUptime } from '../services/utils';

const POLL_INTERVAL = 10000;

export default function BackendHealthCard() {
  const [health, setHealth]   = useState<BackendHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  const fetch = useCallback(() => {
    getBackendHealth()
      .then(h => { setHealth(h); setError(false); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetch]);

  if (loading) {
    return (
      <div className="card">
        <div className="card__header">
          <Server size={16} className="text-cyan" />
          <span className="card__title">Backend Health</span>
        </div>
        <div className="node-skeleton" />
        <div className="node-skeleton node-skeleton--short" />
      </div>
    );
  }

  if (error || !health) {
    return (
      <div className="card">
        <div className="card__header">
          <Server size={16} />
          <span className="card__title">Backend Health</span>
          <span className="badge badge--red">Unreachable</span>
        </div>
        <div className="empty-state" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          Unable to reach backend
          <button className="icon-btn" onClick={fetch} title="Retry"><RefreshCw size={13} /></button>
        </div>
      </div>
    );
  }

  const isOk         = health.status === 'ok';
  const receiverOk   = health.receiver.running && health.receiver.listening;

  return (
    <div className="card">
      <div className="card__header">
        <Server size={16} className="text-cyan" />
        <span className="card__title">Backend Health</span>
        <span className={`badge ${isOk ? 'badge--green' : 'badge--red'}`}>
          {health.status.toUpperCase()}
        </span>
        <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={fetch} title="Refresh">
          <RefreshCw size={13} />
        </button>
      </div>

      <div className="device-health__name">{health.service} <span className="label">v{health.version}</span></div>

      <div className="device-health__grid">
        <div className="device-stat">
          <Clock size={13} className="text-muted" />
          <span className="label">Uptime</span>
          <span className="value">{formatUptime(health.uptime_seconds)}</span>
        </div>
        <div className="device-stat">
          <Radio size={13} className="text-muted" />
          <span className="label">Receiver</span>
          <span className={`value ${receiverOk ? 'text-green' : 'text-red'}`}>
            {receiverOk ? 'Running' : 'Stopped'}
          </span>
        </div>
        <div className="device-stat">
          <span className="label">Mode</span>
          <span className="value">{health.receiver.mode}</span>
        </div>
        <div className="device-stat">
          <span className="label">Port</span>
          <span className="value">{health.receiver.port}</span>
        </div>
        <div className="device-stat">
          <span className="label">Listening</span>
          <span className={`value ${health.receiver.listening ? 'text-green' : 'text-red'}`}>
            {health.receiver.listening ? 'Yes' : 'No'}
          </span>
        </div>
        <div className="device-stat">
          <span className="label">Read-only</span>
          <span className="value">{health.read_only ? 'Yes' : 'No'}</span>
        </div>
      </div>

      {health.receiver.bind_error && (
        <div className="node-details-evidence" style={{ borderLeftColor: 'var(--red)', color: 'var(--red)' }}>
          Bind error: {health.receiver.bind_error}
        </div>
      )}

      <div className="device-health__bar-label">
        <span className="label">RECEIVER</span>
        <span className="value" style={{ color: receiverOk ? 'var(--green)' : 'var(--red)' }}>
          {receiverOk ? 'Healthy' : 'Degraded'}
        </span>
      </div>
      <div className="device-health__bar-wrap">
        <div
          className="device-health__bar"
          style={{ width: receiverOk ? '100%' : '30%', background: receiverOk ? 'var(--green)' : 'var(--red)' }}
        />
      </div>
    </div>
  );
}
