import { useApp } from '../context/AppContext';
import { WifiOff, Loader, RefreshCw } from 'lucide-react';

export default function ConnectionStatus() {
  const { connection, lastPacketMs } = useApp();

  if (connection === 'connected') return null;

  return (
    <div className={`connection-banner connection-banner--${connection}`} role="alert">
      <div className="connection-banner__icon">
        {connection === 'reconnecting' ? <Loader size={18} className="spin" /> : <WifiOff size={18} />}
      </div>
      <div className="connection-banner__text">
        <strong>
          {connection === 'reconnecting' ? 'Reconnecting to ESP32…' : 'ESP32 Connection Lost'}
        </strong>
        {lastPacketMs !== null && (
          <span>Last data received {(lastPacketMs / 1000).toFixed(0)}s ago</span>
        )}
      </div>
      {connection === 'disconnected' && (
        <button className="connection-banner__retry">
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
