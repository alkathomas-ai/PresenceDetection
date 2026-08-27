import { useState, useEffect, useRef, useCallback } from 'react';
import type { RoomPresenceResponse, WsEnvelope } from '../types/RoomPresence';
import { getRoomPresence } from '../services/roomPresenceApi';

// Derive WS URL from the same env var as REST — swaps http(s) → ws(s)
const BASE = import.meta.env.VITE_API_BASE_URL as string;
const WS_URL = BASE.replace(/^http/, 'ws') + '/ws/live';

const SUBSCRIBE_MSG = JSON.stringify({ action: 'subscribe', types: ['room_presence_update'] });
const RECONNECT_DELAY = 3000;

export type WsStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface UseRoomPresenceResult {
  data: RoomPresenceResponse | null;
  wsStatus: WsStatus;
}

export function useRoomPresence(): UseRoomPresenceResult {
  const [data, setData]         = useState<RoomPresenceResponse | null>(null);
  const [wsStatus, setWsStatus] = useState<WsStatus>('connecting');
  const wsRef      = useRef<WebSocket | null>(null);
  const timerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intentionalClose = useRef(false);

  // Seed from REST snapshot; WS takes over for live updates
  useEffect(() => {
    getRoomPresence()
      .then(snap => setData(snap))
      .catch(() => {/* non-fatal — WS will fill in */});
  }, []);

  const connect = useCallback(() => {
    // Clear any pending reconnect timer
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }

    intentionalClose.current = false;
    setWsStatus('connecting');

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(SUBSCRIBE_MSG);
      setWsStatus('connected');
    };

    ws.onmessage = (event) => {
      try {
        const envelope = JSON.parse(event.data as string) as WsEnvelope;
        if (envelope.type === 'room_presence_update') {
          setData(envelope.data as RoomPresenceResponse);
        }
      } catch { /* ignore malformed */ }
    };

    ws.onclose = () => {
      // Don't reconnect if we closed it ourselves (StrictMode cleanup / unmount)
      if (intentionalClose.current) return;
      setWsStatus('reconnecting');
      timerRef.current = setTimeout(connect, RECONNECT_DELAY);
    };

    ws.onerror = () => {
      // onclose fires right after onerror, reconnect logic lives there
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      intentionalClose.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      // Only close if socket is still opening or open — avoids the StrictMode error
      const ws = wsRef.current;
      if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) {
        ws.close();
      }
    };
  }, [connect]);

  return { data, wsStatus };
}
