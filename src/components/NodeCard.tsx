import type { Node } from '../types/Node';
import { Cpu } from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function statusDotClass(status: string): string {
  if (status === 'online')  return 'status-dot status-dot--green';
  if (status === 'offline') return 'status-dot status-dot--red';
  return 'status-dot status-dot--gray';
}

function statusBadgeClass(status: string): string {
  if (status === 'online')  return 'badge badge--green';
  if (status === 'offline') return 'badge badge--red';
  return 'badge badge--gray';
}

function fmt(v: number | null | undefined, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toLocaleString()}${suffix}`;
}

function fmtFloat(v: number | null | undefined, decimals = 2, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toFixed(decimals)}${suffix}`;
}

function relativeTime(iso: string | null): string {
  if (!iso) return '—';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)    return 'Just now';
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface NodeCardProps {
  node: Node;
  onClick: (node: Node) => void;
}

export default function NodeCard({ node, onClick }: NodeCardProps) {
  return (
    <div className="node-card" onClick={() => onClick(node)} role="button" tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick(node)}>

      <div className="node-card__header">
        <Cpu size={14} className="text-cyan" />
        <span className="node-card__title">ESP32 Node {node.node_id}</span>
        <span className={statusBadgeClass(node.status)}>
          {node.status.charAt(0).toUpperCase() + node.status.slice(1)}
        </span>
      </div>

      <div className="node-card__role-row">
        <span className="node-card__role">{node.role.charAt(0).toUpperCase() + node.role.slice(1)}</span>
        <span className="node-card__inferred">
          {node.inferred ? 'Inferred' : 'Observed'}
        </span>
      </div>

      <div className="node-card__ip">{node.ip}</div>

      <div className="node-card__stats">
        <div className="node-card__stat">
          <span className="label">RSSI</span>
          <span className="value">{fmtFloat(node.rssi, 0, ' dBm')}</span>
        </div>
        <div className="node-card__stat">
          <span className="label">Pkt Rate</span>
          <span className="value">{fmt(node.packet_rate, ' pkt/s')}</span>
        </div>
        <div className="node-card__stat">
          <span className="label">CSI Len</span>
          <span className="value">{fmt(node.csi_length)}</span>
        </div>
        <div className="node-card__stat">
          <span className="label">Channel</span>
          <span className="value">{fmt(node.channel)}</span>
        </div>
      </div>

      <div className="node-card__footer">
        <span className={statusDotClass(node.status)} />
        <span className="node-card__last-seen">
          Last seen: {relativeTime(node.last_seen)}
        </span>
      </div>
    </div>
  );
}
