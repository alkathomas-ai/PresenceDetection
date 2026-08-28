import { Bell, Settings, Wifi, WifiOff, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Presence Detection', subtitle: 'Real-time Wi-Fi CSI monitoring' },
  '/live': { title: 'Live Monitor', subtitle: 'Real-time sensor stream' },
  '/signal': { title: 'Signal Analysis', subtitle: 'CSI signal engineering view' },
  // '/ai': { title: 'AI Detection', subtitle: 'Machine learning inference' },
  '/history': { title: 'History', subtitle: 'Detection log & analytics' },
  '/devices': { title: 'Devices', subtitle: 'Connected ESP32 hardware' },
  '/settings': { title: 'Settings', subtitle: 'System configuration' },
};

export default function Topbar() {
  const { connection, device, isLive, lastPacketMs } = useApp();
  const location = useLocation();
  const page = PAGE_TITLES[location.pathname] ?? PAGE_TITLES['/'];

  return (
    <header className="topbar">
      <div className="topbar__left">
        <h1 className="topbar__title">{page.title}</h1>
        <span className="topbar__subtitle">{page.subtitle}</span>
      </div>

      <div className="topbar__right">
        {/* <div className={`live-badge ${isLive && connection === 'connected' ? 'live-badge--active' : ''}`}>
          <span className="live-badge__dot" />
          <span>LIVE</span>
        </div> */}

        {/* <div className="topbar__device-info">
          {connection === 'connected' ? (
            <Wifi size={14} className="text-green" />
          ) : connection === 'reconnecting' ? (
            <Loader size={14} className="text-yellow spin" />
          ) : (
            <WifiOff size={14} className="text-red" />
          )}
          <span className="topbar__device-name">{device?.name ?? 'No device'}</span>
          {lastPacketMs !== null && connection === 'connected' && (
            <span className="topbar__packet-age">{lastPacketMs}ms</span>
          )}
        </div> */}

        <button className="topbar__icon-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button className="topbar__icon-btn" aria-label="Settings">
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}
