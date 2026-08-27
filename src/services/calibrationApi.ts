import type { CalibrationStatusResponse } from '../types/Calibration';

const BASE = import.meta.env.VITE_API_BASE_URL as string;

export async function getCalibrationStatus(node_id?: number): Promise<CalibrationStatusResponse> {
  const q = node_id != null ? `?node_id=${node_id}` : '';
  const res = await fetch(`${BASE}/api/presence/calibration/status${q}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<CalibrationStatusResponse>;
}

export async function startCalibration(
  node_id: number,
  duration_seconds = 20,
): Promise<CalibrationStatusResponse> {
  const res = await fetch(`${BASE}/api/presence/calibration/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ node_id, duration_seconds }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<CalibrationStatusResponse>;
}

export async function stopCalibration(node_id: number): Promise<CalibrationStatusResponse> {
  const res = await fetch(`${BASE}/api/presence/calibration/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ node_id }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<CalibrationStatusResponse>;
}

// ─── Dummy data (uncomment if server goes offline) ────────────────────────────

// export function getCalibrationStatus(_node_id?: number): Promise<CalibrationStatusResponse> {
//   return Promise.resolve({
//     timestamp: new Date().toISOString(),
//     auto_calibrate: true,
//     nodes: [
//       {
//         node_id: 2, status: 'complete', calibrated: true,
//         frames: 385, required_frames: 50, duration_seconds: 20,
//         remaining_seconds: null, error: null,
//         baseline: { frames: 385, rssi: -48, profile: 0.0216, profile_mad: 0.0027,
//           change: 0.0306, change_mad: 0.0032, change_p95: 0.0397 },
//       },
//       {
//         node_id: 3, status: 'complete', calibrated: true,
//         frames: 370, required_frames: 50, duration_seconds: 20,
//         remaining_seconds: null, error: null,
//         baseline: { frames: 370, rssi: -46, profile: 0.0198, profile_mad: 0.0024,
//           change: 0.0289, change_mad: 0.0031, change_p95: 0.0381 },
//       },
//     ],
//   });
// }

// export function startCalibration(
//   node_id: number, duration_seconds = 20,
// ): Promise<CalibrationStatusResponse> {
//   return Promise.resolve({
//     timestamp: new Date().toISOString(),
//     auto_calibrate: true,
//     nodes: [{
//       node_id, status: 'calibrating', calibrated: false,
//       frames: 0, required_frames: 50, duration_seconds,
//       remaining_seconds: duration_seconds, error: null, baseline: null,
//     }],
//   });
// }

// export function stopCalibration(node_id: number): Promise<CalibrationStatusResponse> {
//   return Promise.resolve({
//     timestamp: new Date().toISOString(),
//     auto_calibrate: true,
//     nodes: [{
//       node_id, status: 'idle', calibrated: false,
//       frames: 0, required_frames: 50, duration_seconds: 20,
//       remaining_seconds: null, error: null, baseline: null,
//     }],
//   });
// }
