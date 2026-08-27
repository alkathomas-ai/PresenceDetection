export type PresenceState = 'PRESENT' | 'EMPTY';
export type ConnectionState = 'connected' | 'reconnecting' | 'disconnected';
export type ModelType = 'Random Forest' | 'XGBoost' | '1D CNN' | 'LSTM' | 'GRU';

export interface Detection {
  timestamp: number;
  movement: number;
  presence: PresenceState;
  device: string;
  rssi?: number;
  // Future AI fields — optional, never fabricated
  ai_presence?: PresenceState;
  ai_confidence?: number;
  ai_model?: ModelType;
}

export interface SignalPoint {
  time: number;
  value: number;
}

export interface SignalStats {
  mean: number;
  stddev: number;
  min: number;
  max: number;
  peakFrequency: number;
  samplesPerSec: number;
}

export interface DeviceInfo {
  id: string;
  name: string;
  ip?: string;
  rssi?: number;
  firmware: string;
  uptime: number; // seconds
  lastPacketMs: number;
  packetsPerSec: number;
  connected: boolean;
}

export interface ModelInfo {
  name: ModelType;
  task: string;
  classes: string[];
  status: 'active' | 'inactive' | 'error';
  lastInferenceMs?: number;
  version?: string;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
}

export interface RecentEvent {
  id: string;
  timestamp: number;
  type: 'presence_detected' | 'presence_left' | 'signal_spike' | 'device_connected' | 'device_disconnected';
  confidence?: number;
  movement?: number;
}

export interface WebSocketMessage {
  type: 'detection' | 'device_status' | 'model_info' | 'signal_stats';
  payload: Detection | DeviceInfo | ModelInfo | SignalStats;
}
