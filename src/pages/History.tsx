import { useState } from "react";
import { usePresenceHistory } from "../hooks/usePresenceHistory";
import type { HistorySource } from "../hooks/usePresenceHistory";
import { RefreshCw, Loader } from "lucide-react";

const NODES = [
  { label: "All Nodes", value: undefined },
  { label: "Node 2", value: 2 },
  { label: "Node 3", value: 3 },
] as const;
const LIMITS = [10, 25, 50, 100] as const;
const SOURCES = ["memory", "database"] as const;

const STATE_COLOR: Record<string, string> = {
  EMPTY: "text-muted",
  PRESENT: "text-green",
  MOVING: "text-red",
};

export default function History() {
  const [nodeId, setNodeId] = useState<number | undefined>(undefined);
  const [limit, setLimit] = useState<number>(25);
  const [source, setSource] = useState<HistorySource>("memory");

  const { entries, meta, loading, error, refresh } = usePresenceHistory({
    node_id: nodeId,
    limit,
    source,
  });

  return (
    <div className="page">
      {/* ── Controls ── */}
      <div className="history__filters" style={{ flexWrap: "wrap", gap: 8 }}>
        {NODES.map((n) => (
          <button
            key={String(n.value)}
            className={`window-btn ${nodeId === n.value ? "window-btn--active" : ""}`}
            onClick={() => setNodeId(n.value)}
          >
            {n.label}
          </button>
        ))}

        <div
          style={{ width: 1, background: "var(--border)", margin: "0 4px" }}
        />

        {SOURCES.map((s) => (
          <button
            key={s}
            className={`window-btn ${source === s ? "window-btn--active" : ""}`}
            onClick={() => setSource(s)}
          >
            {s === "memory" ? "Memory (live)" : "Database"}
          </button>
        ))}

        <div
          style={{ width: 1, background: "var(--border)", margin: "0 4px" }}
        />

        <select
          className="window-btn"
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          aria-label="Number of rows"
        >
          {LIMITS.map((l) => (
            <option key={l} value={l}>
              {l} rows
            </option>
          ))}
        </select>

        <button
          className="icon-btn"
          onClick={refresh}
          title="Refresh"
          style={{ marginLeft: "auto" }}
        >
          {loading ? (
            <Loader size={14} className="spin" />
          ) : (
            <RefreshCw size={14} />
          )}
        </button>
      </div>

      {/* ── Meta strip ── */}
      {meta && !loading && (
        <div
          style={{
            display: "flex",
            gap: 16,
            fontSize: 12,
            color: "var(--text-secondary)",
          }}
        >
          <span>
            Source:{" "}
            <strong style={{ color: "var(--cyan)" }}>{meta.source}</strong>
          </span>
          {meta.node_id != null && (
            <span>
              Node:{" "}
              <strong style={{ color: "var(--cyan)" }}>{meta.node_id}</strong>
            </span>
          )}
          <span>
            Showing{" "}
            <strong style={{ color: "var(--text)" }}>{meta.count}</strong> of{" "}
            {meta.limit} requested
          </span>
          <span style={{ marginLeft: "auto" }}>
            Updated: {new Date(meta.timestamp).toLocaleTimeString()}
          </span>
        </div>
      )}

      {/* ── Table ── */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="card__header" style={{ padding: "12px 16px" }}>
          <span className="card__title">Presence History Log</span>
        </div>

        {error && (
          <div style={{ padding: "16px", color: "var(--red)", fontSize: 13 }}>
            ⚠ {error} — check server connection or switch to dummy data in{" "}
            <code>presenceHistoryApi.ts</code>
          </div>
        )}

        {loading && !error && (
          <div
            className="csi-history__loading"
            style={{ padding: "20px 16px" }}
          >
            <Loader size={16} className="spin" /> Loading history…
          </div>
        )}

        {!loading && !error && entries.length === 0 && (
          <div className="empty-state">
            No entries returned. Try increasing the limit or switching source.
          </div>
        )}

        {!loading && !error && entries.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table className="history-table" aria-label="Presence history">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Node</th>
                  <th>State</th>
                  <th>Activity</th>
                  <th>Presence Score</th>
                  <th>Motion Score</th>
                  <th>Static Score</th>
                  <th>RSSI</th>
                  <th>Pkt Rate</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => (
                  <tr key={i}>
                    <td className="text-muted">
                      {new Date(e.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        fractionalSecondDigits: 3,
                      })}
                    </td>
                    <td style={{ color: "var(--cyan)" }}>Node {e.node_id}</td>
                    <td className={STATE_COLOR[e.state] ?? ""}>{e.state}</td>
                    <td className="text-muted">{e.activity}</td>
                    <td>{e.presence_score?.toFixed(2) ?? "—"}</td>
                    <td>{e.motion_score?.toFixed(2) ?? "—"}</td>
                    <td>{e.static_score?.toFixed(2) ?? "—"}</td>
                    <td className="text-muted">
                      {e.rssi?.toFixed(1) ?? "—"} dBm
                    </td>
                    <td className="text-muted">
                      {e.packet_rate?.toFixed(1) ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
