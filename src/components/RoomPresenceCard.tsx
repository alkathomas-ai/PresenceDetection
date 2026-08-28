import { useRoomPresence } from '../hooks/useRoomPresence';
import type { NodePresence, RoomState } from '../types/RoomPresence';
import { Loader, Wifi, WifiOff, Radio } from 'lucide-react';

type StateCfg = { label: string; color: string; dimColor: string; icon: string; };

const STATE_CFG: Record<string, StateCfg> = {
  EMPTY:   { label: 'EMPTY',   color: 'var(--green)',  dimColor: 'rgba(34,197,94,.12)',   icon: '○' },
  PRESENT: { label: 'PRESENT', color: 'var(--yellow)', dimColor: 'rgba(245,158,11,.12)',  icon: '◉' },
  MOVING:  { label: 'MOVING',  color: 'var(--red)',    dimColor: 'rgba(239,68,68,.12)',   icon: '◎' },
};
const FALLBACK_CFG = STATE_CFG['EMPTY'];

function NodeRow({ node, label }: { node: NodePresence; label: string }) {
  const cfg = STATE_CFG[node.state] ?? FALLBACK_CFG;
  return (
    <div className="rp-node-row">
      <div className="rp-node-row__header">
        <Radio size={11} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
        <span className="rp-node-row__name">{label}</span>
        <span className="rp-node-row__state-pill" style={{ background: cfg.dimColor, color: cfg.color }}>
          {node.state}
        </span>
        {node.calibrated && <span className="badge badge--gray">CAL</span>}
      </div>
      <div className="rp-node-row__stats">
        <div className="rp-node-stat">
          <span className="rp-node-stat__label">Score</span>
          <span className="rp-node-stat__value">{node.presence_score?.toFixed(2) ?? '—'}</span>
        </div>
        <div className="rp-node-stat">
          <span className="rp-node-stat__label">RSSI</span>
          <span className="rp-node-stat__value">{node.rssi != null ? `${node.rssi.toFixed(1)}` : '—'}</span>
        </div>
        <div className="rp-node-stat">
          <span className="rp-node-stat__label">Rate</span>
          <span className="rp-node-stat__value">{node.packet_rate != null ? `${node.packet_rate.toFixed(1)}` : '—'}</span>
        </div>
        <div className="rp-node-stat">
          <span className="rp-node-stat__label">Activity</span>
          <span className="rp-node-stat__value">{node.activity ?? '—'}</span>
        </div>
      </div>
    </div>
  );
}

export default function RoomPresenceCard() {
  const { data, wsStatus } = useRoomPresence();
  const state = data?.state ?? 'EMPTY';
  const cfg = STATE_CFG[state] ?? FALLBACK_CFG;

  return (
    <div className={`rp-hero rp-hero--${state.toLowerCase()}`}>

      {/* Top bar: label left, WS pill right */}
      <div className="rp-hero__topbar">
        <span className="rp-hero__section-label">ROOM STATE</span>
        <div className="rp-hero__ws-status">
          {wsStatus === 'connected' ? (
            <span className="rp-ws-pill rp-ws-pill--connected"><Wifi size={11} /> LIVE</span>
          ) : wsStatus === 'connecting' || wsStatus === 'reconnecting' ? (
            <span className="rp-ws-pill rp-ws-pill--reconnecting"><Loader size={11} className="spin" />{wsStatus === 'connecting' ? 'CONNECTING' : 'RECONNECTING'}</span>
          ) : (
            <span className="rp-ws-pill rp-ws-pill--disconnected"><WifiOff size={11} /> DISCONNECTED</span>
          )}
        </div>
      </div>

      {/* Central state display */}
      <div className="rp-hero__center">
        <div className="rp-hero__orb" style={{ background: cfg.dimColor, boxShadow: `0 0 32px ${cfg.dimColor}, 0 0 64px ${cfg.dimColor}` }}>
          <span className="rp-hero__orb-icon" style={{ color: cfg.color }}>{cfg.icon}</span>
          {state === 'MOVING' && <>
            <span className="rp-hero__orb-ring" style={{ borderColor: cfg.color }} />
            <span className="rp-hero__orb-ring rp-hero__orb-ring--ccw" style={{ borderColor: cfg.color }} />
            <span className="rp-hero__orb-glow" style={{ background: cfg.color }} />
          </>}
          {state === 'PRESENT' && <span className="rp-hero__orb-pulse" style={{ background: cfg.color }} />}
        </div>
        <div className="rp-hero__state-label" style={{ color: cfg.color }}>{cfg.label}</div>
        {data && <div className="rp-hero__reason">{data.reason}</div>}
      </div>

      {/* Meta row */}
      {data && (
        <div className="rp-hero__meta">
          <span>{data.active_nodes} active node{data.active_nodes !== 1 ? 's' : ''}</span>
          <span className="rp-hero__meta-dot" />
          <span>{new Date(data.timestamp).toLocaleTimeString()}</span>
        </div>
      )}

      {!data && wsStatus !== 'connected' && (
        <div className="rp-hero__reason" style={{ textAlign: 'center' }}>Waiting for data…</div>
      )}

      {/* Node rows */}
      {data && (data.node2 || data.node3) && (
        <div className="rp-nodes">
          {data.node2 && <NodeRow node={data.node2} label="Node 2" />}
          {data.node3 && <NodeRow node={data.node3} label="Node 3" />}
        </div>
      )}
    </div>
  );
}
