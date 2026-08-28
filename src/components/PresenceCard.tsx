import { useApp } from '../context/AppContext';
import { formatDistanceToNow } from '../services/utils';

export default function PresenceCard() {
  const { detection, connection } = useApp();
  const isPresent = detection?.presence === 'PRESENT';

  return (
    <div className="presence-hero">
      <div className="presence-hero__label">LIVE PRESENCE</div>

      <div className={`presence-hero__indicator ${isPresent ? 'presence-hero__indicator--present' : 'presence-hero__indicator--empty'}`}>
        <div className="presence-hero__pulse" />
        <div className={`presence-hero__dot ${isPresent ? 'dot--green' : 'dot--gray'}`} />
        <span className="presence-hero__state">
          {connection === 'disconnected' ? 'UNKNOWN' : isPresent ? 'PRESENT' : 'NO PERSON'}
        </span>
      </div>

      {/* {detection?.ai_confidence !== undefined ? (
        <div className="presence-hero__confidence">
          AI confidence <strong>{detection.ai_confidence}%</strong>
        </div>
      ) : (
        <div className="presence-hero__confidence text-muted">AI data unavailable</div>
      )}

      <div className="presence-hero__meta">
        {detection ? formatDistanceToNow(detection.timestamp) : '—'}
      </div>

      <div className="presence-hero__device text-muted">
        {detection?.device ?? '—'}
      </div> */}
    </div>
  );
}
