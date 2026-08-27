import type { CSIData } from '../types/CSI';
import { Radio } from 'lucide-react';

function fmt(v: number | null | undefined, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toLocaleString()}${suffix}`;
}

function fmtFloat(v: number | null | undefined, decimals = 0, suffix = ''): string {
  if (v === null || v === undefined) return '—';
  return `${v.toFixed(decimals)}${suffix}`;
}

function relativeTime(iso: string | null): string {
  if (!iso) return '—';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)    return 'Just now';
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ${diff % 60}s ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

interface CSIReceiverCardProps {
  nodeId: string;
  data: CSIData;
}

export default function CSIReceiverCard({ nodeId, data }: CSIReceiverCardProps) {
  const hasRawCSI = data.amplitude !== null || data.lltf !== null || data.htltf !== null;

  return (
    <div className="csi-receiver-card">
      <div className="csi-receiver-card__header">
        <Radio size={14} className="text-cyan" />
        <span className="csi-receiver-card__title">Node {nodeId}</span>
        <span className="node-card__inferred">Receiver</span>
      </div>

      <div className="csi-receiver-card__stats">
        <div className="csi-receiver-card__stat">
          <span className="label">RSSI</span>
          <span className="value">{fmtFloat(data.rssi, 0, ' dBm')}</span>
        </div>
        <div className="csi-receiver-card__stat">
          <span className="label">Channel</span>
          <span className="value">{fmt(data.channel)}</span>
        </div>
        <div className="csi-receiver-card__stat">
          <span className="label">CSI Length</span>
          <span className="value">{fmt(data.csi_length)}</span>
        </div>
        <div className="csi-receiver-card__stat">
          <span className="label">Packet Rate</span>
          <span className="value">{fmt(data.packet_rate, ' pkt/s')}</span>
        </div>
        <div className="csi-receiver-card__stat">
          <span className="label">Sequence</span>
          <span className="value">{fmt(data.sequence)}</span>
        </div>
        <div className="csi-receiver-card__stat">
          <span className="label">Wi-Fi Channel</span>
          <span className="value">{fmt(data.channel)}</span>
        </div>
      </div>

      <div className="csi-receiver-card__footer">
        <span className="label">Last CSI packet</span>
        <span className="value" style={{ fontSize: 12 }}>{relativeTime(data.recv_time)}</span>
      </div>

      {!hasRawCSI && (
        <div className="csi-receiver-card__raw-note">
          Raw CSI not included — use include_csi=true to load waveform
        </div>
      )}
    </div>
  );
}
