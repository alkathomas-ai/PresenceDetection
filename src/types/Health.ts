export interface BackendReceiverHealth {
  running: boolean;
  listening: boolean;
  port: number;
  mode: string;
  bind_error: string | null;
}

export interface BackendHealth {
  status: string;
  service: string;
  version: string;
  uptime_seconds: number;
  timestamp: string;
  receiver: BackendReceiverHealth;
  read_only: boolean;
}
