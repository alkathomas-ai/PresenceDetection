import { useState, useEffect, useCallback, useRef } from 'react';
import { getPresenceHistory } from '../services/presenceHistoryApi';
import type { PresenceHistoryResponse, PresenceHistoryEntry } from '../types/PresenceHistory';

export type HistorySource = 'memory' | 'database';

interface UsePresenceHistoryOptions {
  node_id?: number;
  limit?: number;
  source?: HistorySource;
  start?: string;
  end?: string;
}

interface UsePresenceHistoryResult {
  entries: PresenceHistoryEntry[];
  meta: Omit<PresenceHistoryResponse, 'entries'> | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function usePresenceHistory(opts: UsePresenceHistoryOptions = {}): UsePresenceHistoryResult {
  const [entries, setEntries] = useState<PresenceHistoryEntry[]>([]);
  const [meta, setMeta]       = useState<Omit<PresenceHistoryResponse, 'entries'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPresenceHistory(opts);
      if (!mountedRef.current) return;
      const { entries: e, ...rest } = res;
      setEntries(e);
      setMeta(rest);
    } catch (e) {
      if (!mountedRef.current) return;
      setError(e instanceof Error ? e.message : 'Failed to load history');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.node_id, opts.limit, opts.source, opts.start, opts.end]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();
    return () => { mountedRef.current = false; };
  }, [fetch]);

  return { entries, meta, loading, error, refresh: fetch };
}
