import { Activity, TrendingUp, Signal, Radio, Users, Zap } from 'lucide-react';
import { useRoomPresence } from '../hooks/useRoomPresence';

function KpiCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <div className="kpi-card">
      <div className="kpi-card__icon" style={{ color: color ?? 'var(--text-secondary)' }}>
        <Icon size={16} />
      </div>
      <div className="kpi-card__label">{label}</div>
      <div className="kpi-card__value" style={{ color }}>{value}</div>
      {sub && <div className="kpi-card__sub">{sub}</div>}
    </div>
  );
}

export default function KpiCards() {
  const { data: room } = useRoomPresence();

  const n2 = room?.node2;
  const n3 = room?.node3;

  const roomState  = room?.state ?? '—';
  const stateColor = roomState === 'EMPTY' ? 'var(--green)'
    : roomState === 'MOVING' ? 'var(--red)' : 'var(--yellow)';

  const presenceScore = (n2 || n3)
    ? Math.max(n2?.presence_score ?? 0, n3?.presence_score ?? 0).toFixed(2)
    : '—';

  const motionScore = (n2 || n3)
    ? Math.max(n2?.motion_score ?? 0, n3?.motion_score ?? 0).toFixed(3)
    : '—';

  const avgRssi = (n2 && n3)
    ? (((n2.rssi ?? 0) + (n3.rssi ?? 0)) / 2).toFixed(1)
    : ((n2?.rssi ?? n3?.rssi) != null ? (n2?.rssi ?? n3?.rssi)!.toFixed(1) : '—');

  const rssiNum = parseFloat(avgRssi);
  const signalQuality = isNaN(rssiNum) ? '—'
    : rssiNum > -50 ? 'Excellent' : rssiNum > -65 ? 'Good' : 'Weak';
  const signalColor = signalQuality === 'Excellent' ? 'var(--green)'
    : signalQuality === 'Good' ? 'var(--yellow)' : 'var(--red)';

  const avgPktRate = (n2 && n3)
    ? (((n2.packet_rate ?? 0) + (n3.packet_rate ?? 0)) / 2).toFixed(1)
    : ((n2?.packet_rate ?? n3?.packet_rate) != null ? (n2?.packet_rate ?? n3?.packet_rate)!.toFixed(1) : '—');

  return (
    <div className="kpi-grid">
      <KpiCard
        icon={Activity}
        label="Room State"
        value={roomState}
        sub={room ? `${room.active_nodes} active node${room.active_nodes !== 1 ? 's' : ''}` : undefined}
        color={stateColor}
      />
      <KpiCard
        icon={TrendingUp}
        label="Motion Score"
        value={motionScore}
        sub="max across nodes"
        color="var(--cyan)"
      />
      <KpiCard
        icon={Zap}
        label="Presence Score"
        value={presenceScore}
        sub="max across nodes"
        color="var(--purple)"
      />
      <KpiCard
        icon={Signal}
        label="Signal Quality"
        value={signalQuality}
        sub={avgRssi !== '—' ? `${avgRssi} dBm avg` : undefined}
        color={signalColor}
      />
      <KpiCard
        icon={Radio}
        label="Node 2 RSSI"
        value={n2?.rssi != null ? `${n2.rssi.toFixed(1)} dBm` : '—'}
        sub={n2?.activity}
        color="var(--cyan)"
      />
      <KpiCard
        icon={Users}
        label="Packet Rate"
        value={avgPktRate !== '—' ? `${avgPktRate} pkt/s` : '—'}
        sub="avg both nodes"
        color="var(--text)"
      />
    </div>
  );
}
