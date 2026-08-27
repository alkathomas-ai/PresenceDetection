import type { RoomPresenceResponse } from '../types/RoomPresence';

// ─── Real API (uncomment when server is ready) ────────────────────────────────

const BASE = import.meta.env.VITE_API_BASE_URL as string;

export async function getRoomPresence(): Promise<RoomPresenceResponse> {
  const res = await fetch(`${BASE}/api/room-presence`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<RoomPresenceResponse>;
}

// ─── Dummy snapshot (UI demo — remove when server is ready) ──────────────────

// export function getRoomPresence(): Promise<RoomPresenceResponse> {
//   return Promise.resolve({
//     timestamp: new Date().toISOString(),
//     state: 'PRESENT',
//     active_nodes: 1,
//     reason: 'Node 3 indicates presence; Node 2 does not',
//     node2: {
//       node_id: 2,
//       valid: true,
//       state: 'EMPTY',
//       activity: 'EMPTY',
//       presence_score: 0,
//       motion_score: 0,
//       static_score: 0,
//       rssi: -44.1,
//       packets: 34588,
//       packet_rate: 19.2,
//       sequence_gaps: 14,
//       calibrated: true,
//     },
//     node3: {
//       node_id: 3,
//       valid: true,
//       state: 'PRESENT',
//       activity: 'STATIONARY',
//       presence_score: 62.47,
//       motion_score: 0,
//       static_score: 61.34,
//       rssi: -45.9,
//       packets: 33074,
//       packet_rate: 19.1,
//       sequence_gaps: 15,
//       calibrated: true,
//     },
//   });
// }
