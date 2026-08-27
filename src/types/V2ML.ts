export interface V2MLProbabilities {
  EMPTY: number;
  PRESENT: number;
  MOVING: number;
}

export interface V2MLWindow {
  window_start: number;
  window_end: number;
  node2_packets: number;
  node3_packets: number;
  pair_count: number;
  pair_coverage: number;
  median_offset_ms: number;
}

export interface V2MLClassification {
  label: string;
  probabilities: V2MLProbabilities;
}

export interface V2MLRaw extends V2MLClassification {
  n_frames: Record<string, number>;
}

export interface V2MLSmoothed extends V2MLClassification {
  n_windows_averaged: number;
  ready: boolean;
}

export interface V2MLStatus {
  timestamp: string;
  enabled: boolean;
  insufficient: boolean;
  reasons: string[];
  window: V2MLWindow;
  raw: V2MLRaw;
  smoothed: V2MLSmoothed;
  model: Record<string, unknown>;
}