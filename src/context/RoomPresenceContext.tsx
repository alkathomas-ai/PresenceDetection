import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { RoomPresenceResponse, WsEnvelope } from '../types/RoomPresence';
import { getRoomPresence } from '../services/roomPresenceApi';

const BASE = import.meta.env.VITE_API_BASE_URL as string;
const WS_URL = BASE.replace(/^http/, 'ws') + '/ws/live';
const SUBSCRIBE_MSG = JSON.stringify({ action: 'subscribe', types: ['room_presence_update'] });
const RECONNECT_DELAY = 3000;

export type WsStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

// ─── External store (lives outside React entirely) ────────────────────────────
interface StoreState {
  data: RoomPresenceResponse | null;
  wsStatus: WsStatus;
}

let state: StoreState = { data: null, wsStatus: 'connecting' };
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach(l => l());
}

function setState(patch: Partial<StoreState>) {
  state = { ...state, ...patch };
  notify();
}

function getSnapshot(): StoreState {
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

// ─── WS singleton — started once, survives StrictMode ────────────────────────
let wsBooted = false;

function boot() {
  if (wsBooted) return;
  wsBooted = true;

  let ws: WebSocket | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;

  function connect() {
    setState({ wsStatus: 'connecting' });
    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      ws!.send(SUBSCRIBE_MSG);
      setState({ wsStatus: 'connected' });
    };

    ws.onmessage = (ev) => {
      try {
        const env = JSON.parse(ev.data as string) as WsEnvelope;
        if (env.type === 'room_presence_update') {
          const incoming = env.data as RoomPresenceResponse;
          const prev = state.data;
          setState({
            data: {
              ...incoming,
              node2: incoming.node2 ? { ...prev?.node2, ...incoming.node2 } : prev?.node2 ?? null,
              node3: incoming.node3 ? { ...prev?.node3, ...incoming.node3 } : prev?.node3 ?? null,
            } as RoomPresenceResponse,
          });
        }
      } catch { /* ignore */ }
    };

    ws.onclose = () => {
      setState({ wsStatus: 'reconnecting' });
      retryTimer = setTimeout(connect, RECONNECT_DELAY);
    };

    ws.onerror = () => { /* onclose handles reconnect */ };
  }

  // REST seed first, then open WS
  getRoomPresence()
    .then(snap => setState({ data: snap }))
    .catch(() => {})
    .finally(() => connect());
}
// ─────────────────────────────────────────────────────────────────────────────

interface RoomPresenceContextValue {
  data: RoomPresenceResponse | null;
  wsStatus: WsStatus;
}

const RoomPresenceContext = createContext<RoomPresenceContextValue>({
  data: null,
  wsStatus: 'connecting',
});

export function RoomPresenceProvider({ children }: { children: ReactNode }) {
  // useSyncExternalStore is React's official API for external stores
  // It handles StrictMode, concurrent mode, and tearing correctly
  const { data, wsStatus } = useSyncExternalStore(subscribe, getSnapshot);

  // Boot the WS singleton (no-op after first call)
  boot();

  return (
    <RoomPresenceContext.Provider value={{ data, wsStatus }}>
      {children}
    </RoomPresenceContext.Provider>
  );
}

export function useRoomPresence(): RoomPresenceContextValue {
  return useContext(RoomPresenceContext);
}
