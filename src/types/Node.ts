export type NodeStatus = 'online' | 'offline' | 'unknown';
export type NodeRole = 'sender' | 'receiver';
export type NodeStatusSource = 'observed_packets' | 'inferred' | string;

export interface Node {
  node_id: number;
  role: NodeRole;
  ip: string;
  status: NodeStatus;
  status_source: NodeStatusSource;
  inferred: boolean;
  evidence: string;
  last_seen: string | null;
  seconds_since_last_packet: number | null;
  packets_received: number | null;
  invalid_packets: number | null;
  packet_rate: number | null;
  sequence: number | null;
  sequence_gaps: number | null;
  missed_packets: number | null;
  rssi: number | null;
  rssi_mean: number | null;
  channel: number | null;
  csi_length: number | null;
  uptime_seconds: number | null;
  source_address: string | null;
  first_seen: string | null;
}

export interface NodeThresholds {
  online_seconds: number;
  stale_seconds: number;
  packet_rate_window_seconds: number;
}

export interface NodeCounters {
  total_datagrams: number;
  unparseable_packets: number;
  unexpected_node_packets: number;
  unexpected_node_ids: number[];
}

export interface NodeListResponse {
  timestamp: string;
  nodes: Node[];
  thresholds: NodeThresholds;
  counters: NodeCounters;
}
