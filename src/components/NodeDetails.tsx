import { useEffect, useState } from 'react';
import { X, Cpu } from 'lucide-react';
import type { Node } from '../types/Node';
import { getNode } from '../services/nodeApi';
import { formatUptime } from '../services/utils';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(v: number | null | undefined, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toLocaleString()}${suffix}`;
}

function fmtFloat(v: number | null | undefined, decimals = 2, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toFixed(decimals)}${suffix}`;
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

function relativeTime(iso: string | null): string {
  if (!iso) return '—';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)    return 'Just now';
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ${diff % 60}s ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function fmtSeconds(s: number | null): string {
  if (s === null) return '—';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  if (m === 0) return `${sec}s ago`;
  return `${m}m ${sec}s ago`;
}

function statusBadgeClass(status: string): string {
  if (status === 'online')  return 'badge badge--green';
  if (status === 'offline') return 'badge badge--red';
  return 'badge badge--gray';
}

// ─── Row helper ───────────────────────────────────────────────────────────────

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="model-info__row">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

interface NodeDetailsProps {
  nodeId: number;
  onClose: () => void;
}

export default function NodeDetails({ nodeId, onClose }: NodeDetailsProps) {
  const [node, setNode] = useState<Node | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setNode(null);
    setError(null);

    getNode(nodeId)
      .then(n => { if (!cancelled) setNode(n); })
      .catch(() => { if (!cancelled) setError('Failed to load node details.'); });

    return () => { cancelled = true; };
  }, [nodeId]);

  return (
    <div className="node-details-backdrop" onClick={onClose}>
      <div className="node-details-panel" onClick={e => e.stopPropagation()}>

        <div className="node-details-panel__header">
          <Cpu size={16} className="text-cyan" />
          <span className="node-details-panel__title">ESP32 Node {nodeId}</span>
          <button className="topbar__icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        {error && (
          <div className="connection-banner connection-banner--disconnected" style={{ margin: '16px' }}>
            {error}
          </div>
        )}

        {!node && !error && (
          <div className="node-details-panel__body">
            <div className="node-skeleton" />
            <div className="node-skeleton node-skeleton--short" />
            <div className="node-skeleton" />
          </div>
        )}

        {node && (
          <div className="node-details-panel__body">

            {/* Identity */}
            <div className="node-details-section">
              <div className="node-details-identity">
                <div>
                  <div className="node-details-name">Node {node.node_id}</div>
                  <div className="node-details-sub">
                    {node.role.charAt(0).toUpperCase() + node.role.slice(1)} · {node.ip}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className={statusBadgeClass(node.status)}>
                    {node.status.charAt(0).toUpperCase() + node.status.slice(1)}
                  </span>
                  <span className="node-card__inferred">
                    {node.inferred ? 'Inferred' : 'Observed'}
                  </span>
                </div>
              </div>
              {node.evidence && (
                <div className="node-details-evidence">{node.evidence}</div>
              )}
            </div>

            <div className="node-details-divider" />

            {/* Packet Statistics */}
            <div className="node-details-section">
              <div className="node-details-section__title">Packet Statistics</div>
              <div className="model-info">
                <Row label="Packets received"    value={fmt(node.packets_received)} />
                <Row label="Invalid packets"     value={fmt(node.invalid_packets)} />
                <Row label="Packet rate"         value={fmt(node.packet_rate, ' pkt/s')} />
                <Row label="Sequence"            value={fmt(node.sequence)} />
                <Row label="Sequence gaps"       value={fmt(node.sequence_gaps)} />
                <Row label="Missed packets"      value={fmt(node.missed_packets)} />
              </div>
            </div>

            <div className="node-details-divider" />

            {/* Signal */}
            <div className="node-details-section">
              <div className="node-details-section__title">Signal</div>
              <div className="model-info">
                <Row label="RSSI"         value={fmtFloat(node.rssi, 0, ' dBm')} />
                <Row label="Average RSSI" value={fmtFloat(node.rssi_mean, 2, ' dBm')} />
                <Row label="Channel"      value={fmt(node.channel)} />
                <Row label="CSI length"   value={fmt(node.csi_length)} />
              </div>
            </div>

            <div className="node-details-divider" />

            {/* Connection */}
            <div className="node-details-section">
              <div className="node-details-section__title">Connection</div>
              <div className="model-info">
                <Row label="Last seen"               value={`${fmtDate(node.last_seen)} (${relativeTime(node.last_seen)})`} />
                <Row label="Since last packet"       value={fmtSeconds(node.seconds_since_last_packet)} />
                <Row label="First seen"              value={fmtDate(node.first_seen)} />
                <Row label="Uptime"                  value={node.uptime_seconds !== null ? formatUptime(node.uptime_seconds) : '—'} />
                <Row label="Source address"          value={node.source_address ?? '—'} />
                <Row label="Status source"           value={node.status_source} />
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
