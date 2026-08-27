import type { PresenceHistoryResponse } from '../types/PresenceHistory';

export interface PresenceHistoryParams {
  node_id?: number;
  limit?: number;
  source?: 'memory' | 'database';
  start?: string;
  end?: string;
}

// ─── Real API (uncomment when server is ready) ────────────────────────────────

const BASE = import.meta.env.VITE_API_BASE_URL as string;

export async function getPresenceHistory(
  params: PresenceHistoryParams = {},
): Promise<PresenceHistoryResponse> {
  const { node_id, limit = 50, source = 'memory', start, end } = params;
  const q = new URLSearchParams();
  if (node_id != null) q.set('node_id', String(node_id));
  q.set('limit', String(limit));
  q.set('source', source);
  if (start) q.set('start', start);
  if (end)   q.set('end', end);
  const res = await fetch(`${BASE}/api/presence/history?${q}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<PresenceHistoryResponse>;
}

// ─── Dummy data (UI demo — uncomment if server goes offline) ─────────────────

// export function getPresenceHistory(
//   params: PresenceHistoryParams = {},
// ): Promise<PresenceHistoryResponse> {
//   const node_id = params.node_id ?? 2;
//   const limit   = params.limit   ?? 10;
//   const now     = Date.now();
//   const entries = Array.from({ length: limit }, (_, i) => ({
//     timestamp:      new Date(now - (limit - i) * 500).toISOString(),
//     node_id,
//     state:          'EMPTY' as const,
//     activity:       'EMPTY',
//     presence:       false,
//     presence_score: parseFloat((Math.random() * 0.2).toFixed(2)),
//     motion_score:   parseFloat((Math.random() * 0.4).toFixed(2)),
//     static_score:   0,
//     rssi:           -44 + parseFloat((Math.random() * 0.5).toFixed(1)),
//     packet_rate:    18.9,
//   }));
//   return Promise.resolve({
//     timestamp: new Date().toISOString(),
//     source:    'memory',
//     node_id,
//     count:     entries.length,
//     limit,
//     entries,
//   });
// }
