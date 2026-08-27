import type { RoomState } from './RoomPresence';

export interface PresenceHistoryEntry {
  timestamp: string;
  node_id: number;
  state: RoomState;
  activity: string;
  presence: boolean;
  presence_score: number;
  motion_score: number;
  static_score: number;
  rssi: number;
  packet_rate: number;
}

export interface PresenceHistoryResponse {
  timestamp: string;
  source: 'memory' | 'database';
  node_id: number | null;
  count: number;
  limit: number;
  entries: PresenceHistoryEntry[];
}
