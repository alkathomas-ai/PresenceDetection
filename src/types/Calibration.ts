export interface CalibrationBaseline {
  frames: number;
  rssi: number;
  profile: number;
  profile_mad: number;
  change: number;
  change_mad: number;
  change_p95: number;
}

export interface CalibrationNodeStatus {
  node_id: number;
  status: 'idle' | 'calibrating' | 'complete' | 'error' | string;
  calibrated: boolean;
  frames: number;
  required_frames: number;
  duration_seconds: number;
  remaining_seconds: number | null;
  error: string | null;
  baseline: CalibrationBaseline | null;
}

export interface CalibrationStatusResponse {
  timestamp: string;
  auto_calibrate: boolean;
  nodes: CalibrationNodeStatus[];
}
