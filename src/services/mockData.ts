/**
 * MOCK DATA — for development
 * Will replace with real WebSocket data in production.
 */
import type { Detection, DeviceInfo, ModelInfo, SignalStats, RecentEvent, SignalPoint } from '../types/Detection';

export const MOCK_DEVICE: DeviceInfo = {
  id: 'esp32-wrover-01',
  name: 'ESP32-WROVER',
  ip: '192.168.1.42',
  rssi: -48,
  firmware: 'ESPectre v2.1',
  uptime: 9660,
  lastPacketMs: 32,
  packetsPerSec: 48,
  connected: true,
};

export const MOCK_MODEL: ModelInfo = {
  name: 'Random Forest',
  task: 'Binary Presence Classification',
  classes: ['EMPTY', 'PRESENT'],
  status: 'active',
  lastInferenceMs: 34,
  version: 'v1.0',
  accuracy: 94.2,
  precision: 93.7,
  recall: 95.1,
  f1: 94.4,
};

export const MOCK_SIGNAL_STATS: SignalStats = {
  mean: 0.43,
  stddev: 0.18,
  min: 0.04,
  max: 0.91,
  peakFrequency: 2.4,
  samplesPerSec: 50,
};

export function generateMockDetection(overrides?: Partial<Detection>): Detection {
  const movement = Math.random() * 0.4 + 0.5;
  return {
    timestamp: Date.now(),
    movement,
    presence: movement > 0.55 ? 'PRESENT' : 'EMPTY',
    device: 'ESP32-WROVER',
    rssi: -48 + Math.floor(Math.random() * 6 - 3),
    ai_presence: movement > 0.55 ? 'PRESENT' : 'EMPTY',
    ai_confidence: Math.round(88 + Math.random() * 10),
    ai_model: 'Random Forest',
    ...overrides,
  };
}

export function generateMockSignalHistory(points = 60): SignalPoint[] {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    time: now - (points - i) * 1000,
    value: parseFloat((Math.random() * 0.6 + 0.2).toFixed(3)),
  }));
}

export function generateMockEvents(count = 8): RecentEvent[] {
  const types: RecentEvent['type'][] = [
    'presence_detected', 'presence_left', 'signal_spike',
    'presence_detected', 'presence_left', 'presence_detected',
  ];
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => ({
    id: `evt-${i}`,
    timestamp: now - i * 90000,
    type: types[i % types.length],
    confidence: 88 + Math.floor(Math.random() * 10),
    movement: parseFloat((Math.random() * 0.6 + 0.2).toFixed(2)),
  }));
}
