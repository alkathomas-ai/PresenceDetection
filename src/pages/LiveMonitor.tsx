import SignalChart from '../components/SignalChart';
import RoomMotion3D from '../components/RoomMotion3D';
import MovementMeter from '../components/MovementMeter';
import AIActivityTimeline from '../components/AIActivityTimeline';
import ConnectionStatus from '../components/ConnectionStatus';
import { useApp } from '../context/AppContext';

export default function LiveMonitor() {
  const { detection, device, lastPacketMs } = useApp();

  return (
    <div className="page">
      <RoomMotion3D />
      
      <ConnectionStatus />

      {/* <div className="grid grid--3col">
        <div className="card">
          <div className="card__header"><span className="card__title">Data Stream</span></div>
          <div className="live-stream-info">
            <div className={`live-badge live-badge--active`}>
              <span className="live-badge__dot" /><span>LIVE</span>
            </div>
            <div className="live-stream-stat">
              <span className="label">Samples/sec</span>
              <span className="value">{device?.packetsPerSec ?? '—'}</span>
            </div>
            <div className="live-stream-stat">
              <span className="label">Last packet</span>
              <span className="value">{lastPacketMs !== null ? `${lastPacketMs} ms` : '—'}</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card__header"><span className="card__title">Current Movement</span></div>
          <div className="live-big-value">{detection?.movement.toFixed(3) ?? '—'}</div>
        </div>
        <div className="card">
          <div className="card__header"><span className="card__title">AI Confidence</span></div>
          <div className="live-big-value" style={{ color: 'var(--purple)' }}>
            {detection?.ai_confidence !== undefined ? `${detection.ai_confidence}%` : '—'}
          </div>
        </div>
      </div> */}

      <SignalChart />

      {/* <div className="grid grid--2col"> */}
        {/* <MovementMeter /> */}
        {/* <AIActivityTimeline /> */}
      {/* </div> */}

      
    </div>
  );
}
