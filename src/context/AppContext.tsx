import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Detection, DeviceInfo, ModelInfo, SignalStats, RecentEvent, SignalPoint } from '../types/Detection';
import type { ConnectionState } from '../types/Detection';
import {
  MOCK_DEVICE, MOCK_MODEL, MOCK_SIGNAL_STATS,
  generateMockDetection, generateMockSignalHistory, generateMockEvents,
} from '../services/mockData';

const MAX_SIGNAL_POINTS = 300;
const MAX_HISTORY = 50;

interface AppState {
  connection: ConnectionState;
  detection: Detection | null;
  device: DeviceInfo | null;
  model: ModelInfo | null;
  signalStats: SignalStats | null;
  signalHistory: SignalPoint[];
  detectionHistory: Detection[];
  events: RecentEvent[];
  lastPacketMs: number | null;
  isLive: boolean;
}

interface AppContextValue extends AppState {
  setIsLive: (v: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    connection: 'connected',
    detection: generateMockDetection(),
    device: MOCK_DEVICE,
    model: MOCK_MODEL,
    signalStats: MOCK_SIGNAL_STATS,
    signalHistory: generateMockSignalHistory(60),
    detectionHistory: Array.from({ length: 10 }, () => generateMockDetection()),
    events: generateMockEvents(8),
    lastPacketMs: 32,
    isLive: true,
  });

  const isLiveRef = useRef(state.isLive);
  isLiveRef.current = state.isLive;

  // MOCK: simulate live data stream — replace with real WebSocket in production
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isLiveRef.current) return;
      const newDetection = generateMockDetection();
      const newPoint: SignalPoint = { time: Date.now(), value: newDetection.movement };

      setState(prev => {
        const newHistory = [...prev.signalHistory, newPoint].slice(-MAX_SIGNAL_POINTS);
        const newDetectionHistory = [newDetection, ...prev.detectionHistory].slice(0, MAX_HISTORY);

        // Generate event if presence changed
        const prevPresence = prev.detection?.presence;
        let newEvents = prev.events;
        if (prevPresence && prevPresence !== newDetection.presence) {
          const evt: RecentEvent = {
            id: `evt-${Date.now()}`,
            timestamp: Date.now(),
            type: newDetection.presence === 'PRESENT' ? 'presence_detected' : 'presence_left',
            confidence: newDetection.ai_confidence,
            movement: newDetection.movement,
          };
          newEvents = [evt, ...prev.events].slice(0, 50);
        }

        return {
          ...prev,
          detection: newDetection,
          signalHistory: newHistory,
          detectionHistory: newDetectionHistory,
          events: newEvents,
          lastPacketMs: Math.floor(Math.random() * 60 + 10),
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const setIsLive = useCallback((v: boolean) => {
    setState(prev => ({ ...prev, isLive: v }));
  }, []);

  return (
    <AppContext.Provider value={{ ...state, setIsLive }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
