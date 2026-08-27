export interface CSIData {
  node_id: number;
  sequence: number | null;
  timestamp_us: number | null;
  recv_time: string | null;
  rssi: number | null;
  channel: number | null;
  csi_length: number | null;
  packet_rate: number | null;
  amplitude: number[] | null;
  lltf: number[] | null;
  htltf: number[] | null;
  normalized: boolean;
}

export interface CSILatestResponse {
  timestamp: string;
  nodes: Record<string, CSIData>;
}

// /api/csi/{node_id}/latest returns a plain string (recv_time or status)
export type CSINodeLatestResponse = string;

export interface CSIHistoryResponse {
  timestamp: string;
  node_id: number;
  count: number;
  limit: number;
  include_csi: boolean;
  samples: CSIData[];
}

export interface CSIErrorDetail {
  csi_receivers: number[];
}

export interface CSIErrorBody {
  code: string;
  message: string;
  details?: CSIErrorDetail;
}

export interface CSIErrorResponse {
  error: CSIErrorBody;
}
