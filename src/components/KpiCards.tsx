import { useApp } from '../context/AppContext';
import { Activity, Cpu, Brain, TrendingUp, Clock, Signal } from 'lucide-react';
import { formatUptime } from '../services/utils';

function KpiCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <div className="kpi-card">
      <div className="kpi-card__icon" style={{ color: color ?? 'var(--text-secondary)' }}>
        <Icon size={16} />
      </div>
      <div className="kpi-card__label">{label}</div>
      <div className="kpi-card__value" style={{ color: color }}>{value}</div>
      {sub && <div className="kpi-card__sub">{sub}</div>}
    </div>
  );
}

export default function KpiCards() {
  const { detection, device } = useApp();

  const movement = detection?.movement ?? 0;
  const signalQuality = device?.rssi !== undefined
    ? device.rssi > -55 ? 'Excellent' : device.rssi > -70 ? 'Good' : 'Weak'
    : '—';

  return (
    <div className="kpi-grid">
      <KpiCard
        icon={Activity}
        label="Presence"
        value={detection?.presence ?? '—'}
        color={detection?.presence === 'PRESENT' ? 'var(--green)' : 'var(--text-secondary)'}
      />
      <KpiCard
        icon={Brain}
        label="AI Confidence"
        value={detection?.ai_confidence !== undefined ? `${detection.ai_confidence}%` : '—'}
        sub={detection?.ai_model}
        color="var(--purple)"
      />
      <KpiCard
        icon={TrendingUp}
        label="Movement"
        value={movement.toFixed(2)}
        color="var(--cyan)"
      />
      <KpiCard
        icon={Signal}
        label="Signal Quality"
        value={signalQuality}
        sub={device?.rssi !== undefined ? `${device.rssi} dBm` : undefined}
        color={signalQuality === 'Excellent' ? 'var(--green)' : signalQuality === 'Good' ? 'var(--yellow)' : 'var(--red)'}
      />
      <KpiCard
        icon={Cpu}
        label="Device"
        value={device?.name ?? '—'}
        sub={device?.connected ? 'Online' : 'Offline'}
        color={device?.connected ? 'var(--green)' : 'var(--red)'}
      />
      <KpiCard
        icon={Clock}
        label="Uptime"
        value={device ? formatUptime(device.uptime) : '—'}
        sub={device ? `${device.packetsPerSec} pkt/s` : undefined}
      />
    </div>
  );
}
