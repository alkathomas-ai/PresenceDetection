import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { RoomPresenceProvider } from './context/RoomPresenceContext';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import LiveMonitor from './pages/LiveMonitor';
import SignalAnalysis from './pages/SignalAnalysis';
import AIDetection from './pages/AIDetection';
import History from './pages/History';
import Devices from './pages/Devices';
import Settings from './pages/Settings';

export default function App() {
  return (
    <ThemeProvider>
      <RoomPresenceProvider>
        <AppProvider>
          <HashRouter>
            <div className="app-shell">
              <Sidebar />
              <div className="app-main">
                <Topbar />
                <main className="app-content">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/live" element={<LiveMonitor />} />
                    <Route path="/signal" element={<SignalAnalysis />} />
                    <Route path="/ai" element={<AIDetection />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/devices" element={<Devices />} />
                    <Route path="/settings" element={<Settings />} />
                  </Routes>
                </main>
              </div>
            </div>
          </HashRouter>
        </AppProvider>
      </RoomPresenceProvider>
    </ThemeProvider>
  );
}
