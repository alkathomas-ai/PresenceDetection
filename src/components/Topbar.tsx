import { Bell, Settings, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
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
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const page = PAGE_TITLES[location.pathname] ?? PAGE_TITLES['/'];

  return (
    <header className="topbar">
      <div className="topbar__left">
        <h1 className="topbar__title">{page.title}</h1>
        <span className="topbar__subtitle">{page.subtitle}</span>
      </div>

      <div className="topbar__right">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button className="topbar__icon-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>
        {/* <button className="topbar__icon-btn" aria-label="Settings">
          <Settings size={18} />
        </button> */}
      </div>
    </header>
  );
}
