import { useEffect, useState, useCallback, useMemo } from 'react';
import { Radio, RefreshCw, Loader } from 'lucide-react';
import type { CSIData, CSILatestResponse } from '../types/CSI';
import { getLatestCSI, CSIApiError } from '../services/csiApi';
import CSIReceiverCard from './CSIReceiverCard';
import CSIHistory from './CSIHistory';

const POLL_INTERVAL = 5000;

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="csi-receiver-card csi-receiver-card--skeleton">
      <div className="node-skeleton" />
      <div className="node-skeleton node-skeleton--short" />
      <div className="node-skeleton" />
      <div className="node-skeleton node-skeleton--short" />
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CSIMonitoring() {
  const [response, setResponse]   = useState<CSILatestResponse | null>(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchLatest = useCallback(() => {
    getLatestCSI(false)
      .then(res => {
        setResponse(res);
        setLastUpdated(new Date());
        setError(null);
        setLoading(false);
      })
      .catch(err => {
        if (err instanceof CSIApiError) {
          setError(err.message);
        } else {
          setError('Unable to load CSI data. Check backend connection.');
        }
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchLatest();
    const id = setInterval(fetchLatest, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchLatest]);

  // Derive receiver IDs from the response — never hard-coded
  const receiverIds = useMemo<number[]>(() => {
    if (!response) return [];
    return Object.keys(response.nodes)
      .map(k => parseInt(k, 10))
      .sort((a, b) => a - b);
  }, [response]);

  const nodeEntries = useMemo<[string, CSIData][]>(() => {
    if (!response) return [];
    return Object.entries(response.nodes).sort(([a], [b]) => parseInt(a) - parseInt(b));
  }, [response]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Section header */}
      <div className="card__header" style={{ padding: 0 }}>
        <Radio size={16} className="text-cyan" />
        <span style={{ fontSize: 15, fontWeight: 700 }}>CSI Monitoring</span>
        <span className="label" style={{ marginLeft: 4 }}>Channel State Information — Receivers</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          {lastUpdated && !loading && (
            <span className="label">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
          {!loading && !error && (
            <span className="label">Auto-refresh {POLL_INTERVAL / 1000}s</span>
          )}
          <button className="icon-btn" onClick={fetchLatest} title="Refresh now">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="connection-banner connection-banner--disconnected">
          <div className="connection-banner__text">
            <strong>Unable to load CSI data</strong>
            <span>{error}</span>
          </div>
          <button className="connection-banner__retry" onClick={fetchLatest}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && !error && (
        <div className="grid grid--2col">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* Receiver cards */}
      {!loading && !error && nodeEntries.length > 0 && (
        <div className="grid grid--2col">
          {nodeEntries.map(([id, data]) => (
            <CSIReceiverCard key={id} nodeId={id} data={data} />
          ))}
        </div>
      )}

      {!loading && !error && nodeEntries.length === 0 && (
        <div className="empty-state card">No CSI receivers returned by the backend.</div>
      )}

      {/* Polling indicator */}
      {!loading && !error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)' }}>
          <Loader size={11} className="spin" />
          Polling /api/csi/latest every {POLL_INTERVAL / 1000}s
        </div>
      )}

      {/* History — receiver IDs come from the backend response, never hard-coded */}
      {receiverIds.length > 0 && (
        <CSIHistory receiverIds={receiverIds} />
      )}
    </div>
  );
}
