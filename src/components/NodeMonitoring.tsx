import { useEffect, useState, useCallback } from 'react';
import { Network, RefreshCw, Loader } from 'lucide-react';
import type { Node, NodeThresholds, NodeCounters } from '../types/Node';
import { getNodes } from '../services/nodeApi';
import NodeCard from './NodeCard';
import NodeDetails from './NodeDetails';

const POLL_INTERVAL = 5000;

// ─── Summary bar ─────────────────────────────────────────────────────────────

function NodeSummary({ nodes }: { nodes: Node[] }) {
  const online  = nodes.filter(n => n.status === 'online').length;
  const offline = nodes.filter(n => n.status === 'offline').length;
  const unknown = nodes.filter(n => n.status === 'unknown').length;

  return (
    <div className="node-summary">
      <div className="node-summary__stat">
        <span className="label">Total</span>
        <span className="value">{nodes.length}</span>
      </div>
      <div className="node-summary__stat">
        <span className="label">Online</span>
        <span className="value text-green">{online}</span>
      </div>
      <div className="node-summary__stat">
        <span className="label">Offline</span>
        <span className="value text-red">{offline}</span>
      </div>
      <div className="node-summary__stat">
        <span className="label">Unknown</span>
        <span className="value text-muted">{unknown}</span>
      </div>
    </div>
  );
}

// ─── Thresholds ───────────────────────────────────────────────────────────────

function ThresholdsCard({ thresholds }: { thresholds: NodeThresholds }) {
  return (
    <div className="card">
      <div className="card__header">
        <span className="card__title">Monitoring Thresholds</span>
      </div>
      <div className="model-info">
        <div className="model-info__row">
          <span className="label">Online after</span>
          <span className="value">{thresholds.online_seconds}s</span>
        </div>
        <div className="model-info__row">
          <span className="label">Stale after</span>
          <span className="value">{thresholds.stale_seconds}s</span>
        </div>
        <div className="model-info__row">
          <span className="label">Pkt-rate window</span>
          <span className="value">{thresholds.packet_rate_window_seconds}s</span>
        </div>
      </div>
    </div>
  );
}

// ─── Counters ─────────────────────────────────────────────────────────────────

function CountersCard({ counters }: { counters: NodeCounters }) {
  return (
    <div className="card">
      <div className="card__header">
        <span className="card__title">CSI Ingestion</span>
      </div>
      <div className="node-counters">
        <div className="node-counter">
          <span className="node-counter__value">{counters.total_datagrams.toLocaleString()}</span>
          <span className="label">Total datagrams</span>
        </div>
        <div className="node-counter">
          <span className="node-counter__value">{counters.unparseable_packets.toLocaleString()}</span>
          <span className="label">Unparseable</span>
        </div>
        <div className="node-counter">
          <span className="node-counter__value">{counters.unexpected_node_packets.toLocaleString()}</span>
          <span className="label">Unexpected pkts</span>
        </div>
        <div className="node-counter">
          <span className="node-counter__value">{counters.unexpected_node_ids.length}</span>
          <span className="label">Unknown node IDs</span>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="node-card node-card--skeleton">
      <div className="node-skeleton" />
      <div className="node-skeleton node-skeleton--short" />
      <div className="node-skeleton" />
      <div className="node-skeleton node-skeleton--short" />
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function NodeMonitoring() {
  const [nodes, setNodes]           = useState<Node[]>([]);
  const [thresholds, setThresholds] = useState<NodeThresholds | null>(null);
  const [counters, setCounters]     = useState<NodeCounters | null>(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchNodes = useCallback(() => {
    getNodes()
      .then(res => {
        setNodes(res.nodes);
        setThresholds(res.thresholds);
        setCounters(res.counters);
        setError(null);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to load node status. Backend connection unavailable.');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchNodes();
    const id = setInterval(fetchNodes, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchNodes]);

  return (
    <div className="page" style={{ gap: 16 }}>

      {/* Section header */}
      <div className="card__header" style={{ padding: 0 }}>
        <Network size={16} className="text-cyan" />
        <span style={{ fontSize: 15, fontWeight: 700 }}>Network Nodes</span>
        <span className="label" style={{ marginLeft: 4 }}>ESP32 CSI Sensor Health</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          {!loading && !error && (
            <span className="label">Auto-refresh 5s</span>
          )}
          <button className="icon-btn" onClick={fetchNodes} title="Refresh now">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="connection-banner connection-banner--disconnected">
          <div className="connection-banner__text">
            <strong>Unable to load node status</strong>
            <span>Backend connection unavailable</span>
          </div>
          <button className="connection-banner__retry" onClick={fetchNodes}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && !error && (
        <div className="grid grid--3col">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* Loaded */}
      {!loading && !error && (
        <>
          <NodeSummary nodes={nodes} />

          {nodes.length === 0 ? (
            <div className="empty-state card">No nodes returned by the backend.</div>
          ) : (
            <div className="grid grid--3col">
              {nodes.map(node => (
                <NodeCard key={node.node_id} node={node} onClick={n => setSelectedId(n.node_id)} />
              ))}
            </div>
          )}

          {/* {thresholds && counters && (
            <div className="grid grid--2col">
              <CountersCard counters={counters} />
              <ThresholdsCard thresholds={thresholds} />
            </div>
          )} */}
        </>
      )}

      {/* Loading indicator while polling (after first load) */}
      {!loading && !error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)' }}>
          <Loader size={11} className="spin" />
          Polling every {POLL_INTERVAL / 1000}s
        </div>
      )}

      {/* Detail modal */}
      {selectedId !== null && (
        <NodeDetails nodeId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
