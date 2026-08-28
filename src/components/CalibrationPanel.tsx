import { useCalibration } from "../hooks/useCalibration";
import type { CalibrationNodeStatus } from "../types/Calibration";
import {
  RefreshCw,
  Loader,
  CheckCircle,
  AlertCircle,
  Clock,
  Square,
} from "lucide-react";

const DURATION_OPTIONS = [10, 20, 30, 60] as const;
import { useState } from "react";

function StatusBadge({ status }: { status: string }) {
  if (status === "complete")
    return <span className="badge badge--green">COMPLETE</span>;
  if (status === "calibrating")
    return <span className="badge badge--yellow">CALIBRATING</span>;
  if (status === "error")
    return <span className="badge badge--red">ERROR</span>;
  return <span className="badge badge--gray">{status.toUpperCase()}</span>;
}

function NodeCalibrationCard({ node }: { node: CalibrationNodeStatus }) {
  const isCalibrating = node.status === "calibrating";
  const progress =
    node.required_frames > 0
      ? Math.min(100, Math.round((node.frames / node.required_frames) * 100))
      : 0;

  return (
    <div className="calib-card calib-card--selected">
      {/* Header */}
      <div className="calib-node__header">
        <span className="calib-node__name">Node {node.node_id}</span>
        <StatusBadge status={node.status} />
        {node.calibrated ? (
          <CheckCircle
            size={14}
            style={{ color: "var(--green)", flexShrink: 0 }}
          />
        ) : (
          <AlertCircle
            size={14}
            style={{ color: "var(--yellow)", flexShrink: 0 }}
          />
        )}
      </div>

      {/* Progress bar */}
      {isCalibrating && (
        <div className="calib-node__progress-wrap">
          <div
            className="calib-node__progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Stats */}
      <div className="calib-node__stats">
        <span className="label">
          Frames{" "}
          <strong className="value">
            {node.frames} / {node.required_frames}
          </strong>
        </span>
        <span className="label">
          Duration <strong className="value">{node.duration_seconds}s</strong>
        </span>
        {node.remaining_seconds != null && (
          <span
            className="label"
            style={{
              color: "var(--yellow)",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Clock size={11} />
            <strong className="value">{node.remaining_seconds}s left</strong>
          </span>
        )}
        {node.error && (
          <span className="label" style={{ color: "var(--red)" }}>
            {node.error}
          </span>
        )}
      </div>

      {/* Baseline */}
      {node.baseline && (
        <div className="calib-node__baseline">
          <span className="label" style={{ marginBottom: 4, display: "block" }}>
            Baseline
          </span>
          <div className="calib-node__baseline-grid">
            <span className="label">
              RSSI <strong className="value">{node.baseline.rssi} dBm</strong>
            </span>
            <span className="label">
              Profile{" "}
              <strong className="value">
                {node.baseline.profile.toFixed(4)}
              </strong>
            </span>
            <span className="label">
              Change{" "}
              <strong className="value">
                {node.baseline.change.toFixed(4)}
              </strong>
            </span>
            <span className="label">
              P95{" "}
              <strong className="value">
                {node.baseline.change_p95.toFixed(4)}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalibrationPanel() {
  const {
    status,
    loading,
    error,
    starting,
    stopping,
    triggerStartAll,
    triggerStop,
    refresh,
  } = useCalibration();
  const [duration, setDuration] = useState<number>(20);
  const [startingAll, setStartingAll] = useState(false);
  const [stoppingAll, setStoppingAll] = useState(false);

  const allNodeIds = status?.nodes.map((n) => n.node_id) ?? [];
  const calibratingNodes =
    status?.nodes.filter((n) => n.status === "calibrating") ?? [];
  const isAnyCalibrating = calibratingNodes.length > 0;

  const handleStart = async () => {
    if (!status || allNodeIds.length === 0) return;
    setStartingAll(true);
    try {
      await triggerStartAll(allNodeIds, duration);
    } finally {
      setStartingAll(false);
    }
  };

  const handleStopAll = async () => {
    if (calibratingNodes.length === 0) return;
    setStoppingAll(true);
    try {
      for (const node of calibratingNodes) {
        await triggerStop(node.node_id);
      }
    } finally {
      setStoppingAll(false);
    }
  };

  const startDisabled =
    loading || startingAll || starting !== null || !status || isAnyCalibrating;

  return (
    <section className="card">
      {/* Header */}
      <div className="card__header">
        <span className="card__title">Presence Calibration</span>
        {status && (
          <span className="label" style={{ marginLeft: 4 }}>
            Auto-calibrate:{" "}
            <strong
              style={{
                color: status.auto_calibrate
                  ? "var(--green)"
                  : "var(--text-secondary)",
              }}
            >
              {status.auto_calibrate ? "ON" : "OFF"}
            </strong>
          </span>
        )}
        <button
          className="icon-btn"
          style={{ marginLeft: "auto" }}
          onClick={refresh}
          title="Refresh status"
        >
          {loading ? (
            <Loader size={13} className="spin" />
          ) : (
            <RefreshCw size={13} />
          )}
        </button>
      </div>

      {error && (
        <div style={{ fontSize: 12, color: "var(--red)", padding: "6px 0" }}>
          ⚠ {error}
        </div>
      )}

      {loading && !status && (
        <div className="csi-history__loading">
          <Loader size={14} className="spin" />
          Loading calibration status…
        </div>
      )}

      {status && (
        <>
          <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
            Updated: {new Date(status.timestamp).toLocaleTimeString()}
          </div>

          {/* Node cards — always both, no selection */}
          <div className="calib-cards">
            {status.nodes.map((node) => (
              <NodeCalibrationCard key={node.node_id} node={node} />
            ))}
          </div>

          {/* Controls */}
          <div className="calib-controls">
            {/* Duration selector — hidden while calibrating */}
            {!isAnyCalibrating && (
              <div className="calib-controls__duration">
                <span className="label">Duration</span>
                <div style={{ display: "flex", gap: 4 }}>
                  {DURATION_OPTIONS.map((d) => (
                    <button
                      key={d}
                      className={`window-btn${duration === d ? " window-btn--active" : ""}`}
                      onClick={() => setDuration(d)}
                    >
                      {d}s
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div
              className="calib-controls__action"
              style={{ marginLeft: "auto" }}
            >
              <button
                className="calib-node__start-btn"
                onClick={handleStart}
                disabled={startDisabled || isAnyCalibrating}
                style={{
                  filter: isAnyCalibrating ? "blur(1px)" : "none",
                  opacity: isAnyCalibrating ? 0.5 : 1,
                  cursor: isAnyCalibrating ? "not-allowed" : "pointer",
                }}
              >
                {startingAll ? (
                  <>
                    <Loader size={13} className="spin" /> Starting…
                  </>
                ) : (
                  `Calibrate Both Nodes (${duration}s)`
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
