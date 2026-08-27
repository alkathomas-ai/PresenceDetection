import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { RefreshCw, Loader } from 'lucide-react';
import type { CSIHistoryRecord } from '../types/CSI';
import { getCSIHistory, CSIApiError } from '../services/csiApi';

const LIMITS = [50, 100, 200] as const;
type Limit = typeof LIMITS[number];

interface CSIHistoryProps {
  receiverIds: number[];
}

function formatRecvTime(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function CSIHistory({ receiverIds }: CSIHistoryProps) {
  const defaultNode = receiverIds[0] ?? null;

  const [selectedNode, setSelectedNode] = useState<number | null>(defaultNode);
  const [limit, setLimit]               = useState<Limit>(100);
  const [records, setRecords]           = useState<CSIHistoryRecord[]>([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState<string | null>(null);

  // Keep selectedNode in sync if receiverIds changes (e.g. backend adds nodes)
  useEffect(() => {
    if (selectedNode === null && receiverIds.length > 0) {
      setSelectedNode(receiverIds[0]);
    }
  }, [receiverIds, selectedNode]);

  const fetchHistory = useCallback(() => {
    if (selectedNode === null) return;
    setLoading(true);
    setError(null);

    getCSIHistory(selectedNode, limit)
      .then(res => {
        setRecords(res.samples ?? []);
        setLoading(false);
      })
      .catch(err => {
        if (err instanceof CSIApiError) {
          setError(err.message);
        } else {
          setError('Unable to load CSI history. Check backend connection.');
        }
        setLoading(false);
      });
  }, [selectedNode, limit]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Chart data: map recv_time → rssi, packet_rate
  const chartData = useMemo(() =>
    records
      .filter(r => r.recv_time !== null)
      .map(r => ({
        time: r.recv_time!,
        rssi: r.rssi,
        packet_rate: r.packet_rate,
        sequence: r.sequence,
      })),
    [records],
  );

  const rssiValues = chartData.map(d => d.rssi).filter((v): v is number => v !== null);
  const rssiMin    = rssiValues.length ? Math.min(...rssiValues) : null;
  const rssiMax    = rssiValues.length ? Math.max(...rssiValues) : null;
  const rssiAvg    = rssiValues.length
    ? (rssiValues.reduce((a, b) => a + b, 0) / rssiValues.length).toFixed(1)
    : null;

  if (receiverIds.length === 0) return null;

  return (
    <div className="card">
      <div className="card__header">
        <span className="card__title">CSI History</span>

        {/* Node selector — only shows receiver IDs from the backend */}
        <div className="csi-history__controls">
          {receiverIds.map(id => (
            <button
              key={id}
              className={`window-btn ${selectedNode === id ? 'window-btn--active' : ''}`}
              onClick={() => setSelectedNode(id)}
            >
              Node {id}
            </button>
          ))}
        </div>

        {/* Limit selector */}
        <div className="csi-history__controls">
          {LIMITS.map(l => (
            <button
              key={l}
              className={`window-btn ${limit === l ? 'window-btn--active' : ''}`}
              onClick={() => setLimit(l)}
            >
              {l}
            </button>
          ))}
        </div>

        <button className="icon-btn" onClick={fetchHistory} title="Refresh history">
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Stats row */}
      {!loading && !error && rssiValues.length > 0 && (
        <div className="signal-chart__stats">
          <span className="stat-chip">Min RSSI <strong>{rssiMin} dBm</strong></span>
          <span className="stat-chip">Max RSSI <strong>{rssiMax} dBm</strong></span>
          <span className="stat-chip">Avg RSSI <strong>{rssiAvg} dBm</strong></span>
          <span className="stat-chip">Records <strong>{records.length}</strong></span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="csi-history__loading">
          <Loader size={14} className="spin" />
          <span>Loading CSI history for Node {selectedNode}…</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="connection-banner connection-banner--disconnected">
          <div className="connection-banner__text">
            <strong>Unable to load CSI history</strong>
            <span>{error}</span>
          </div>
          <button className="connection-banner__retry" onClick={fetchHistory}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* RSSI chart */}
      {!loading && !error && chartData.length > 0 && (
        <div className="signal-chart__chart">
          <div className="label" style={{ marginBottom: 6 }}>
            Node {selectedNode} — RSSI over received packets
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={formatRecvTime}
                tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `${v}`}
              />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6 }}
                labelFormatter={(label: unknown) => typeof label === 'string' ? formatRecvTime(label) : String(label)}
                formatter={(v: unknown, name: unknown) => [
                  typeof v === 'number' ? `${v} dBm` : '—',
                  String(name),
                ]}
              />
              {rssiAvg !== null && (
                <ReferenceLine
                  y={parseFloat(rssiAvg)}
                  stroke="var(--yellow)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.5}
                  label={{ value: 'avg', fill: 'var(--text-secondary)', fontSize: 10 }}
                />
              )}
              <Line
                type="monotone"
                dataKey="rssi"
                stroke="var(--cyan)"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
                name="RSSI"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Packet rate chart — only if data has non-null packet_rate */}
      {!loading && !error && chartData.some(d => d.packet_rate !== null) && (
        <div className="signal-chart__chart">
          <div className="label" style={{ marginBottom: 6 }}>
            Node {selectedNode} — Packet rate
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis
                domain={[0, 'auto']}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6 }}
                formatter={(v: unknown) => [
                  typeof v === 'number' ? `${v} pkt/s` : '—',
                  'Packet rate',
                ]}
              />
              <Line
                type="monotone"
                dataKey="packet_rate"
                stroke="var(--purple)"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
                name="Packet rate"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && chartData.length === 0 && (
        <div className="empty-state">No CSI history records returned for Node {selectedNode}.</div>
      )}
    </div>
  );
}
