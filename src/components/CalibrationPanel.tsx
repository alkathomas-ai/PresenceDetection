import { useState } from 'react';
import { useCalibration } from '../hooks/useCalibration';
import type { CalibrationNodeStatus } from '../types/Calibration';
import { RefreshCw, Loader, CheckCircle, AlertCircle, Clock, Check } from 'lucide-react';

const DURATION_OPTIONS = [10, 20, 30, 60] as const;

function StatusBadge({ status }: { status: string }) {
  if (status === 'complete')    return <span className="badge badge--green">COMPLETE</span>;
  if (status === 'calibrating') return <span className="badge badge--yellow">CALIBRATING</span>;
  if (status === 'error')       return <span className="badge badge--red">ERROR</span>;
  return <span className="badge badge--gray">{status.toUpperCase()}</span>;
}

function NodeCalibrationCard({
  node,
  selected,
  stopping,
  onToggle,
  onStop,
}: {
  node: CalibrationNodeStatus;
  selected: boolean;
  stopping: number | null;
  onToggle: (id: number) => void;
  onStop: (id: number) => void;
}) {
  const isCalibrating = node.status === 'calibrating';
  const isStopping    = stopping === node.node_id;
  const progress      = node.required_frames > 0
    ? Math.min(100, Math.round((node.frames / node.required_frames) * 100))
    : 0;

  return (
    <div
      className={`calib-card${selected ? ' calib-card--selected' : ''}`}
      onClick={() => onToggle(node.node_id)}
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && onToggle(node.node_id)}
    >
      {/* Selection indicator */}
      <div className={`calib-card__check${selected ? ' calib-card__check--on' : ''}`}>
        {selected && <Check size={10} strokeWidth={3} />}
      </div>

      {/* Header */}
      <div className="calib-node__header">
        <span className="calib-node__name">Node {node.node_id}</span>
        <StatusBadge status={node.status} />
        {node.calibrated
          ? <CheckCircle size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
          : <AlertCircle size={14} style={{ color: 'var(--yellow)', flexShrink: 0 }} />}
      </div>

      {/* Progress bar */}
      {isCalibrating && (
        <div className="calib-node__progress-wrap">
          <div className="calib-node__progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}

      {/* Stats */}
      <div className="calib-node__stats">
        <span className="label">Frames <strong className="value">{node.frames} / {node.required_frames}</strong></span>
        <span className="label">Duration <strong className="value">{node.duration_seconds}s</strong></span>
        {node.remaining_seconds != null && (
          <span className="label" style={{ color: 'var(--yellow)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} />
            <strong className="value">{node.remaining_seconds}s left</strong>
          </span>
        )}
        {node.error && (
          <span className="label" style={{ color: 'var(--red)' }}>{node.error}</span>
        )}
      </div>

      {/* Baseline */}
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

      {/* Stop button — stopPropagation so click doesn't toggle selection */}
      {isCalibrating && (
        <div className="calib-node__actions" onClick={e => e.stopPropagation()}>
          <button
            className="calib-node__stop-btn"
            onClick={() => onStop(node.node_id)}
            disabled={isStopping}
          >
            {isStopping ? <><Loader size={13} className="spin" />Stopping…</> : 'Stop'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function CalibrationPanel() {
  const { status, loading, error, starting, stopping, triggerStartAll, triggerStop, refresh } = useCalibration();

  const [selectedNodes, setSelectedNodes] = useState<number[]>([]);
  const [duration, setDuration]           = useState<number>(20);
  const [startingAll, setStartingAll]     = useState(false);

  const allNodeIds = status?.nodes.map(n => n.node_id) ?? [];
  const allSelected = allNodeIds.length > 0 && allNodeIds.every(id => selectedNodes.includes(id));

  const toggleNode = (id: number) =>
    setSelectedNodes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleAll = () =>
    setSelectedNodes(allSelected ? [] : allNodeIds);

  const handleStart = async () => {
    if (selectedNodes.length === 0 || !status) return;
    setStartingAll(true);
    try {
      await triggerStartAll(selectedNodes, duration);
    } finally {
      setStartingAll(false);
    }
  };

  const hasCalibratingNode = status?.nodes.some(n => n.status === 'calibrating') ?? false;
  const startDisabled =
    loading || startingAll || starting !== null ||
    !status || selectedNodes.length === 0 || hasCalibratingNode;

  return (
    <section className="card">
      {/* Header */}
      <div className="card__header">
        <span className="card__title">Presence Calibration</span>
        {status && (
          <span className="label" style={{ marginLeft: 4 }}>
            Auto-calibrate:{' '}
            <strong style={{ color: status.auto_calibrate ? 'var(--green)' : 'var(--text-secondary)' }}>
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
        <div className="csi-history__loading">
          <Loader size={14} className="spin" />Loading calibration status…
        </div>
      )}

      {status && (
        <>
          {/* Timestamp + Select All row */}
          <div className="calib-toolbar">
            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              Updated: {new Date(status.timestamp).toLocaleTimeString()}
            </span>
            <button
              className={`calib-select-all${allSelected ? ' calib-select-all--active' : ''}`}
              onClick={toggleAll}
            >
              {allSelected ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {/* Node cards grid */}
          <div className="calib-cards">
            {status.nodes.map(node => (
              <NodeCalibrationCard
                key={node.node_id}
                node={node}
                selected={selectedNodes.includes(node.node_id)}
                stopping={stopping}
                onToggle={toggleNode}
                onStop={triggerStop}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="calib-controls">
            <div className="calib-controls__duration">
              <span className="label">Duration</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {DURATION_OPTIONS.map(d => (
                  <button
                    key={d}
                    className={`window-btn${duration === d ? ' window-btn--active' : ''}`}
                    onClick={() => setDuration(d)}
                    disabled={hasCalibratingNode}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>

            <div className="calib-controls__action">
              {selectedNodes.length === 0 && (
                <span className="calib-hint">Select one or more nodes to start calibration</span>
              )}
              <button
                className="calib-node__start-btn"
                onClick={handleStart}
                disabled={startDisabled}
              >
                {startingAll
                  ? <><Loader size={13} className="spin" />Starting…</>
                  : `Start Calibration${selectedNodes.length > 1 ? ` (${selectedNodes.length} nodes)` : ''}`}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
