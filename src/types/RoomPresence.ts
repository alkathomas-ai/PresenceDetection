export type RoomState = 'PRESENT' | 'EMPTY' | 'MOVING';

export interface NodePresence {
  node_id: number;
  valid: boolean;
  state: RoomState;
  activity: string;
  presence_score: number;
  motion_score: number;
  static_score: number;
  rssi: number;
  packets: number;
  packet_rate: number;
  sequence_gaps: number;
  calibrated: boolean;
}

export interface RoomPresenceResponse {
  timestamp: string;
  state: RoomState;
  active_nodes: number;
  reason: string;
  node2: NodePresence | null;
  node3: NodePresence | null;
}

export interface WsEnvelope {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}
