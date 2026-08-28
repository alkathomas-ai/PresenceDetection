import { useRoomPresence } from '../hooks/useRoomPresence';
import type { NodePresence, RoomState } from '../types/RoomPresence';
import { Loader, Wifi, WifiOff } from 'lucide-react';

const STATE_CONFIG: Record<RoomState, { emoji: string; label: string; cls: string }> = {
  EMPTY:   { emoji: '🟢', label: 'EMPTY',   cls: 'rp-hero--empty' },
  PRESENT: { emoji: '🟠', label: 'PRESENT', cls: 'rp-hero--present' },
  MOVING:  { emoji: '🔴', label: 'MOVING',  cls: 'rp-hero--moving' },
};

function NodeRow({ node, label }: { node: NodePresence; label: string }) {
  const stateColor = node.state === 'EMPTY' ? 'text-muted'
    : node.state === 'MOVING' ? 'text-red' : 'text-green';

  return (
    <div className="rp-node-row">
      <div className="rp-node-row__header">
        <span className="rp-node-row__name">{label}</span>
        <span className={`rp-node-row__state ${stateColor}`}>{node.state}</span>
        {node.calibrated && <span className="badge badge--gray">CAL</span>}
      </div>
      <div className="rp-node-row__stats">
        <span className="label">Activity <strong className="value">{node.activity ?? '—'}</strong></span>
        <span className="label">Score <strong className="value">{node.presence_score?.toFixed(1) ?? '—'}</strong></span>
        <span className="label">RSSI <strong className="value">{node.rssi != null ? `${node.rssi.toFixed(1)} dBm` : '—'}</strong></span>
        <span className="label">Rate <strong className="value">{node.packet_rate != null ? `${node.packet_rate.toFixed(1)} pkt/s` : '—'}</strong></span>
      </div>
    </div>
  );
}

export default function RoomPresenceCard() {
  const { data, wsStatus } = useRoomPresence();
  const state = data?.state ?? 'EMPTY';
  const cfg   = STATE_CONFIG[state];

  return (
    <div className={`rp-hero ${cfg.cls}`}>
      {/* Connection status pill */}
      <div className="rp-hero__ws-status">
        {wsStatus === 'connected' ? (
          <span className="rp-ws-pill rp-ws-pill--connected"><Wifi size={12} /> LIVE</span>
        ) : wsStatus === 'connecting' || wsStatus === 'reconnecting' ? (
          <span className="rp-ws-pill rp-ws-pill--reconnecting"><Loader size={12} className="spin" /> {wsStatus === 'connecting' ? 'CONNECTING' : 'RECONNECTING'}</span>
        ) : (
          <span className="rp-ws-pill rp-ws-pill--disconnected"><WifiOff size={12} /> DISCONNECTED</span>
        )}
      </div>

      {/* Main state */}
      <div className="rp-hero__label">ROOM STATE</div>
      <div className="rp-hero__state">
        <span className="rp-hero__emoji">{cfg.emoji}</span>
        <span className="rp-hero__text">{cfg.label}</span>
      </div>

      {data && (
        <>
          <div className="rp-hero__reason">{data.reason}</div>
          <div className="rp-hero__meta">
            {data.active_nodes} active node{data.active_nodes !== 1 ? 's' : ''} &nbsp;·&nbsp;
            {new Date(data.timestamp).toLocaleTimeString()}
          </div>

          {/* Node supporting info */}
          <div className="rp-nodes">
            {data.node2 && <NodeRow node={data.node2} label="Node 2" />}
            {data.node3 && <NodeRow node={data.node3} label="Node 3" />}
          </div>
        </>
      )}

      {!data && wsStatus !== 'connected' && (
        <div className="rp-hero__reason text-muted">Waiting for data…</div>
      )}
    </div>
  );
}
