import type { Node, NodeListResponse } from '../types/Node';
import type { BackendHealth } from '../types/Health';

// const BASE = import.meta.env.VITE_API_BASE_URL as string;

// async function apiFetch<T>(path: string): Promise<T> {
//   const res = await fetch(`${BASE}${path}`);
//   if (!res.ok) throw new Error(`HTTP ${res.status}`);
//   return res.json() as Promise<T>;
// }

// export function getNodes(includeSender = true): Promise<NodeListResponse> {
//   return apiFetch<NodeListResponse>(`/api/nodes?include_sender=${includeSender}`);
// }

// export function getNode(nodeId: number): Promise<Node> {
//   return apiFetch<Node>(`/api/nodes/${nodeId}`);
// }

// export function getBackendHealth(): Promise<BackendHealth> {
//   return apiFetch<BackendHealth>('/api/health');
// }


// ─── Dummy data ───────────────────────────────────────────────────────────────

const DUMMY_NODES: Node[] = [
  {
    node_id: 1,
    role: 'sender',
    ip: '192.168.0.101',
    status: 'unknown',
    status_source: 'inferred',
    inferred: true,
    evidence: 'Node 1 sends no packets to the laptop; with no CSI arriving there is no evidence either way',
    last_seen: null,
    seconds_since_last_packet: null,
    packets_received: null,
    invalid_packets: null,
    packet_rate: null,
    sequence: null,
    sequence_gaps: null,
    missed_packets: null,
    rssi: null,
    rssi_mean: null,
    channel: null,
    csi_length: null,
    uptime_seconds: null,
    source_address: null,
    first_seen: null,
  },
  {
    node_id: 2,
    role: 'receiver',
    ip: '192.168.0.100',
    status: 'offline',
    status_source: 'observed_packets',
    inferred: false,
    evidence: 'measured from received CSI packets',
    last_seen: new Date(Date.now() - 2145 * 1000).toISOString(),
    seconds_since_last_packet: 2145.773,
    packets_received: 44232,
    invalid_packets: 6,
    packet_rate: 0,
    sequence: 76861,
    sequence_gaps: 98,
    missed_packets: 1153,
    rssi: -50,
    rssi_mean: -49.48,
    channel: 9,
    csi_length: 384,
    uptime_seconds: 9048.15,
    source_address: '192.168.0.100:55160',
    first_seen: new Date(Date.now() - 9048 * 1000).toISOString(),
  },
  {
    node_id: 3,
    role: 'receiver',
    ip: '192.168.0.103',
    status: 'offline',
    status_source: 'observed_packets',
    inferred: false,
    evidence: 'measured from received CSI packets',
    last_seen: new Date(Date.now() - 1800 * 1000).toISOString(),
    seconds_since_last_packet: 1800.0,
    packets_received: 38100,
    invalid_packets: 2,
    packet_rate: 0,
    sequence: 265727,
    sequence_gaps: 54,
    missed_packets: 820,
    rssi: -56,
    rssi_mean: -55.3,
    channel: 9,
    csi_length: 384,
    uptime_seconds: 8200.0,
    source_address: '192.168.0.103:55161',
    first_seen: new Date(Date.now() - 8200 * 1000).toISOString(),
  },
];

const DUMMY_LIST_RESPONSE: NodeListResponse = {
  timestamp: new Date().toISOString(),
  nodes: DUMMY_NODES,
  thresholds: { online_seconds: 3, stale_seconds: 10, packet_rate_window_seconds: 5 },
  counters: { total_datagrams: 170990, unparseable_packets: 0, unexpected_node_packets: 0, unexpected_node_ids: [] },
};

const DUMMY_HEALTH: BackendHealth = {
  status: 'ok',
  service: 'elderly-monitor-backend',
  version: '1.0.0',
  uptime_seconds: 12363.48,
  timestamp: new Date().toISOString(),
  receiver: { running: true, listening: true, port: 5005, mode: 'live', bind_error: null },
  read_only: false,
};

export function getNodes(_includeSender = true): Promise<NodeListResponse> {
  return Promise.resolve(DUMMY_LIST_RESPONSE);
}

export function getNode(nodeId: number): Promise<Node> {
  const node = DUMMY_NODES.find(n => n.node_id === nodeId);
  if (!node) return Promise.reject(new Error('Node not found'));
  return Promise.resolve(node);
}

export function getBackendHealth(): Promise<BackendHealth> {
  return Promise.resolve(DUMMY_HEALTH);
}
