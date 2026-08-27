import type { CSILatestResponse, CSINodeLatestResponse, CSIHistoryResponse, CSIErrorResponse } from '../types/CSI';

export class CSIApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly receivers?: number[],
  ) {
    super(message);
    this.name = 'CSIApiError';
  }
}

// ─── Real API (uncomment when server is ready) ────────────────────────────────

// const BASE = import.meta.env.VITE_API_BASE_URL as string;

// async function apiFetch<T>(path: string): Promise<T> {
//   const res = await fetch(`${BASE}${path}`);
//   if (!res.ok) {
//     try {
//       const body = (await res.json()) as CSIErrorResponse;
//       if (body.error) {
//         throw new CSIApiError(
//           body.error.code,
//           body.error.message,
//           body.error.details?.csi_receivers,
//         );
//       }
//     } catch (e) {
//       if (e instanceof CSIApiError) throw e;
//     }
//     throw new Error(`HTTP ${res.status}`);
//   }
//   return res.json() as Promise<T>;
// }

// /** Latest CSI frame from every receiver */
// export function getLatestCSI(includeCSI = false): Promise<CSILatestResponse> {
//   return apiFetch<CSILatestResponse>(`/api/csi/latest?include_csi=${includeCSI}`);
// }

// /** Latest CSI frame from one receiver (returns a plain string) */
// export function getNodeLatestCSI(nodeId: number): Promise<CSINodeLatestResponse> {
//   return apiFetch<CSINodeLatestResponse>(`/api/csi/${nodeId}/latest`);
// }

// /** Recent CSI frames from one receiver */
// export function getCSIHistory(
//   nodeId: number,
//   limit = 100,
//   includeCSI = false,
// ): Promise<CSIHistoryResponse> {
//   return apiFetch<CSIHistoryResponse>(
//     `/api/csi/${nodeId}/history?limit=${limit}&include_csi=${includeCSI}`,
//   );
// }

// ─── Dummy data (UI demo — keep until server is ready) ────────────────────────

// Suppress unused import warning (CSIErrorResponse used only by real API above)
type _Unused = CSIErrorResponse;

const DUMMY_LATEST: CSILatestResponse = {
  timestamp: new Date().toISOString(),
  nodes: {
    '2': {
      node_id: 2,
      sequence: 76861,
      timestamp_us: 9325017191,
      recv_time: new Date(Date.now() - 2145 * 1000).toISOString(),
      rssi: -50,
      channel: 9,
      csi_length: 384,
      packet_rate: 0,
      amplitude: null,
      lltf: null,
      htltf: null,
      normalized: false,
    },
    '3': {
      node_id: 3,
      sequence: 265727,
      timestamp_us: 14832921960,
      recv_time: new Date(Date.now() - 1800 * 1000).toISOString(),
      rssi: -56,
      channel: 9,
      csi_length: 384,
      packet_rate: 0,
      amplitude: null,
      lltf: null,
      htltf: null,
      normalized: false,
    },
  },
};

function makeDummyHistory(nodeId: number, limit: number): CSIHistoryResponse {
  const baseRssi = nodeId === 2 ? -50 : -56;
  const baseSeq  = nodeId === 2 ? 76861 : 265727;
  const samples = Array.from({ length: limit }, (_, i) => ({
    node_id: nodeId,
    sequence: baseSeq - (limit - i),
    timestamp_us: null,
    recv_time: new Date(Date.now() - (limit - i) * 10000).toISOString(),
    rssi: baseRssi + Math.round((Math.random() - 0.5) * 6),
    channel: 9,
    csi_length: 384,
    packet_rate: 0,
    amplitude: null,
    lltf: null,
    htltf: null,
    normalized: false,
  }));
  return {
    timestamp: new Date().toISOString(),
    node_id: nodeId,
    count: samples.length,
    limit,
    include_csi: false,
    samples,
  };
}

export function getLatestCSI(_includeCSI = false): Promise<CSILatestResponse> {
  return Promise.resolve(DUMMY_LATEST);
}

export function getNodeLatestCSI(_nodeId: number): Promise<CSINodeLatestResponse> {
  return Promise.resolve(new Date().toISOString());
}

export function getCSIHistory(
  nodeId: number,
  limit = 100,
  _includeCSI = false,
): Promise<CSIHistoryResponse> {
  return Promise.resolve(makeDummyHistory(nodeId, limit));
}
