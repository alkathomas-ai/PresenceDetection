import { useState } from 'react';
import { useCalibration } from '../hooks/useCalibration';
import type { CalibrationNodeStatus } from '../types/Calibration';
import { RefreshCw, Loader, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const DURATION_OPTIONS = [10, 20, 30, 60] as const;

function StatusBadge({ status }: { status: string }) {
  if (status === 'complete')    return <span className="badge badge--green">COMPLETE</span>;
  if (status === 'calibrating') return <span className="badge badge--yellow">CALIBRATING</span>;
  if (status === 'error')       return <span className="badge badge--red">ERROR</span>;
  return <span className="badge badge--gray">{status.toUpperCase()}</span>;
}

function NodeCalibrationRow({
  node, starting, stopping, onStart, onStop,
}: {
  node: CalibrationNodeStatus;
  starting: number | null;
  stopping: number | null;
  onStart: (node_id: number, duration: number) => void;
  onStop: (node_id: number) => void;
}) {
  const [duration, setDuration] = useState(20);
  const isStarting   = starting === node.node_id;
  const isStopping   = stopping === node.node_id;
  const isCalibrating = node.status === 'calibrating';
  const progress = node.required_frames > 0
    ? Math.min(100, Math.round((node.frames / node.required_frames) * 100))
    : 0;

  return (
    <div className="calib-node">
      <div className="calib-node__header">
        <span className="calib-node__name">Node {node.node_id}</span>
        <StatusBadge status={node.status} />
        {node.calibrated
          ? <CheckCircle size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
          : <AlertCircle size={14} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
        }
      </div>

      {/* Progress bar — visible while calibrating */}
      {isCalibrating && (
        <div className="calib-node__progress-wrap">
          <div className="calib-node__progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="calib-node__stats">
        <span className="label">Frames <strong className="value">{node.frames} / {node.required_frames}</strong></span>
        <span className="label">Duration <strong className="value">{node.duration_seconds}s</strong></span>
        {node.remaining_seconds != null && (
          <span className="label" style={{ color: 'var(--yellow)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} /> <strong className="value">{node.remaining_seconds}s left</strong>
          </span>
        )}
        {node.error && <span className="label" style={{ color: 'var(--red)' }}>{node.error}</span>}
      </div>

      {/* Baseline — shown when complete */}
      {node.baseline && (
        <div className="calib-node__baseline">
          <span className="label" style={{ marginBottom: 4, display: 'block' }}>Baseline</span>
          <div className="calib-node__baseline-grid">
            <span className="label">RSSI <strong className="value">{node.baseline.rssi} dBm</strong></span>
            <span className="label">Profile <strong className="value">{node.baseline.profile.toFixed(4)}</strong></span>
            <span className="label">Change <strong className="value">{node.baseline.change.toFixed(4)}</strong></span>
            <span className="label">P95 <strong className="value">{node.baseline.change_p95.toFixed(4)}</strong></span>
          </div>
        </div>
      )}

      {/* Start / Stop controls */}
      <div className="calib-node__actions">
        <div style={{ display: 'flex', gap: 4 }}>
          {DURATION_OPTIONS.map(d => (
            <button
              key={d}
              className={`window-btn ${duration === d ? 'window-btn--active' : ''}`}
              onClick={() => setDuration(d)}
              disabled={isCalibrating || isStarting || isStopping}
            >{d}s</button>
          ))}
        </div>
        <button
          className="calib-node__start-btn"
          onClick={() => onStart(node.node_id, duration)}
          disabled={isCalibrating || isStarting || isStopping}
        >
          {isStarting
            ? <><Loader size={13} className="spin" /> Starting…</>
            : isCalibrating
              ? <><Loader size={13} className="spin" /> Calibrating…</>
              : 'Start'
          }
        </button>
        {isCalibrating && (
          <button
            className="calib-node__stop-btn"
            onClick={() => onStop(node.node_id)}
            disabled={isStopping}
          >
            {isStopping ? <><Loader size={13} className="spin" /> Stopping…</> : 'Stop'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function CalibrationPanel() {
  const { status, loading, error, starting, stopping, triggerStart, triggerStop, refresh } = useCalibration();

  return (
    <section className="card">
      <div className="card__header">
        <span className="card__title">Presence Calibration</span>
        {status && (
          <span className="label" style={{ marginLeft: 4 }}>
            Auto-calibrate: <strong style={{ color: status.auto_calibrate ? 'var(--green)' : 'var(--text-secondary)' }}>
              {status.auto_calibrate ? 'ON' : 'OFF'}
            </strong>
          </span>
        )}
        <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={refresh} title="Refresh status">
          {loading ? <Loader size={13} className="spin" /> : <RefreshCw size={13} />}
        </button>
      </div>

      {error && (
        <div style={{ fontSize: 12, color: 'var(--red)', padding: '6px 0' }}>⚠ {error}</div>
      )}

      {loading && !status && (
        <div className="csi-history__loading"><Loader size={14} className="spin" /> Loading calibration status…</div>
      )}

      {status && (
        <>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
            Updated: {new Date(status.timestamp).toLocaleTimeString()}
          </div>
          <div className="calib-nodes">
            {status.nodes.map(node => (
              <NodeCalibrationRow
                key={node.node_id}
                node={node}
                starting={starting}
                stopping={stopping}
                onStart={triggerStart}
                onStop={triggerStop}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
