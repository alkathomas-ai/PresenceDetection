import { Activity, TrendingUp, Signal, Radio, Users, Zap } from 'lucide-react';
import { usePresenceHistory } from '../hooks/usePresenceHistory';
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
  const { data: room }    = useRoomPresence();
  const { entries: e2 }   = usePresenceHistory({ node_id: 2, limit: 10, source: 'memory' });
  const { entries: e3 }   = usePresenceHistory({ node_id: 3, limit: 10, source: 'memory' });

  const latest2 = e2[e2.length - 1];
  const latest3 = e3[e3.length - 1];

  const roomState  = room?.state ?? '—';
  const stateColor = roomState === 'EMPTY' ? 'var(--green)'
    : roomState === 'MOVING' ? 'var(--red)' : 'var(--yellow)';

  const avgRssi = (latest2 && latest3)
    ? ((latest2.rssi + latest3.rssi) / 2).toFixed(1)
    : (latest2?.rssi ?? latest3?.rssi)?.toFixed(1) ?? '—';

  const rssiNum = parseFloat(avgRssi);
  const signalQuality = isNaN(rssiNum) ? '—'
    : rssiNum > -50 ? 'Excellent' : rssiNum > -65 ? 'Good' : 'Weak';
  const signalColor = signalQuality === 'Excellent' ? 'var(--green)'
    : signalQuality === 'Good' ? 'var(--yellow)' : 'var(--red)';

  const avgPktRate = (latest2 && latest3)
    ? ((latest2.packet_rate + latest3.packet_rate) / 2).toFixed(1)
    : (latest2?.packet_rate ?? latest3?.packet_rate)?.toFixed(1) ?? '—';

  const motionScore = latest2 || latest3
    ? Math.max(latest2?.motion_score ?? 0, latest3?.motion_score ?? 0).toFixed(3)
    : '—';

  const presenceScore = latest2 || latest3
    ? Math.max(latest2?.presence_score ?? 0, latest3?.presence_score ?? 0).toFixed(2)
    : '—';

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
        value={latest2 ? `${latest2.rssi.toFixed(1)} dBm` : '—'}
        sub={latest2 ? latest2.activity : undefined}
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
