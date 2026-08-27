import { useApp } from '../context/AppContext';
import { Cpu, Wifi, Clock, Zap } from 'lucide-react';
import { formatUptime } from '../services/utils';

export default function DeviceHealth() {
  const { device } = useApp();

  if (!device) {
    return (
      <div className="card">
        <div className="card__header"><Cpu size={16} /><span className="card__title">Device Health</span></div>
        <div className="empty-state">No device connected</div>
      </div>
    );
  }

  const health = Math.min(100, Math.max(0, 100 + (device.rssi ?? -80) + 30));
  const healthColor = health > 70 ? 'var(--green)' : health > 40 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div className="card">
      <div className="card__header">
        <Cpu size={16} className="text-cyan" />
        <span className="card__title">Device Health</span>
        <span className={`badge ${device.connected ? 'badge--green' : 'badge--red'}`}>
          {device.connected ? 'Connected' : 'Offline'}
        </span>
      </div>

      <div className="device-health__name">{device.name}</div>

      <div className="device-health__grid">
        <div className="device-stat">
          <Wifi size={13} className="text-muted" />
          <span className="label">Signal</span>
          <span className="value">{device.rssi !== undefined ? `${device.rssi} dBm` : '—'}</span>
        </div>
        <div className="device-stat">
          <Clock size={13} className="text-muted" />
          <span className="label">Uptime</span>
          <span className="value">{formatUptime(device.uptime)}</span>
        </div>
        <div className="device-stat">
          <Zap size={13} className="text-muted" />
          <span className="label">Last packet</span>
          <span className="value">{device.lastPacketMs} ms</span>
        </div>
        <div className="device-stat">
          <span className="label">Packets/sec</span>
          <span className="value">{device.packetsPerSec}</span>
        </div>
        <div className="device-stat">
          <span className="label">Firmware</span>
          <span className="value">{device.firmware}</span>
        </div>
        {device.ip && (
          <div className="device-stat">
            <span className="label">IP</span>
            <span className="value">{device.ip}</span>
          </div>
        )}
      </div>

      <div className="device-health__bar-label">
        <span className="label">HEALTH</span>
        <span className="value" style={{ color: healthColor }}>{health}%</span>
      </div>
      <div className="device-health__bar-wrap">
        <div className="device-health__bar" style={{ width: `${health}%`, background: healthColor }} />
      </div>
    </div>
  );
}
