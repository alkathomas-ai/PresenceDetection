import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Activity, BarChart2, Brain, History,
  Cpu, Settings, ChevronLeft, ChevronRight, Wifi,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Overview' },
  { to: '/live', icon: Activity, label: 'Live Monitor' },
  { to: '/signal', icon: BarChart2, label: 'Signal Analysis' },
  { to: '/ai', icon: Brain, label: 'AI Detection' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/devices', icon: Cpu, label: 'Devices' },
];

export default function Sidebar() {
  const { connection, device } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  void location;

  return (
    <aside
      className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}
      aria-label="Main navigation"
    >
      <div className="sidebar__header">
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">
            <Wifi size={16} />
          </div>
          {!collapsed && <span className="sidebar__logo-text">CSI SENSE</span>}
        </div>
        <button
          className="sidebar__collapse-btn"
          onClick={() => setCollapsed(v => !v)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__divider" />

      <nav className="sidebar__nav sidebar__nav--bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`
          }
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>

      <div className="sidebar__status">
        <div className={`status-dot status-dot--${connection === 'connected' ? 'green' : connection === 'reconnecting' ? 'yellow' : 'red'}`} />
        {!collapsed && (
          <div className="sidebar__status-text">
            <span className="sidebar__status-label">System Online</span>
            <span className="sidebar__status-sub">{device?.name ?? 'No device'}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
