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
  normalized: number[] | null;
}

export interface CSILatestResponse {
  timestamp: string;
  nodes: Record<string, CSIData>;
}

export interface CSIHistoryRecord {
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
  normalized: number[] | null;
}

export interface CSIHistoryResponse {
  node_id: number;
  count: number;
  records: CSIHistoryRecord[];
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
