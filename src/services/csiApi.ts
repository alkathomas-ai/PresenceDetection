import type { CSILatestResponse, CSIHistoryResponse, CSIErrorResponse } from '../types/CSI';

// const BASE = import.meta.env.VITE_API_BASE_URL as string;

// Reuses the same fetch pattern as nodeApi.ts.
// Structured backend errors (e.g. NODE_NOT_FOUND) are surfaced as CSIApiError
// so callers can distinguish them from network failures.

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

// async function apiFetch<T>(path: string): Promise<T> {
//   const res = await fetch(`${BASE}${path}`);
//
//   if (!res.ok) {
//     // Try to parse a structured backend error first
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
//
//   return res.json() as Promise<T>;
// }

// export function getLatestCSI(includeCSI = false): Promise<CSILatestResponse> {
//   return apiFetch<CSILatestResponse>(`/api/csi/latest?include_csi=${includeCSI}`);
// }

// export function getCSIHistory(
//   nodeId: number,
//   limit = 100,
//   includeCSI = false,
// ): Promise<CSIHistoryResponse> {
//   return apiFetch<CSIHistoryResponse>(
//     `/api/csi/${nodeId}/history?limit=${limit}&include_csi=${includeCSI}`,
//   );
// }

// ─── Dummy data ───────────────────────────────────────────────────────────────

// Suppress unused import warning for CSIErrorResponse (used only by real API)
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
      normalized: null,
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
      normalized: null,
    },
  },
};

function makeDummyHistory(nodeId: number, count: number): CSIHistoryResponse {
  const baseRssi = nodeId === 2 ? -50 : -56;
  const records = Array.from({ length: count }, (_, i) => ({
    node_id: nodeId,
    sequence: (nodeId === 2 ? 76861 : 265727) - (count - i),
    timestamp_us: null,
    recv_time: new Date(Date.now() - (count - i) * 10000).toISOString(),
    rssi: baseRssi + Math.round((Math.random() - 0.5) * 6),
    channel: 9,
    csi_length: 384,
    packet_rate: 0,
    amplitude: null,
    lltf: null,
    htltf: null,
    normalized: null,
  }));
  return { node_id: nodeId, count: records.length, records };
}

export function getLatestCSI(_includeCSI = false): Promise<CSILatestResponse> {
  return Promise.resolve(DUMMY_LATEST);
}

export function getCSIHistory(
  nodeId: number,
  limit = 100,
  _includeCSI = false,
): Promise<CSIHistoryResponse> {
  return Promise.resolve(makeDummyHistory(nodeId, limit));
}
