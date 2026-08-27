import { useState, useEffect, useRef, useCallback } from 'react';
import { getLatestCSI } from '../services/csiApi';
import type { CSILatestResponse } from '../types/CSI';

interface UseCSILatestOptions {
  intervalMs?: number;
  includeCSI?: boolean;
}

interface UseCSILatestResult {
  data: CSILatestResponse | null;
  error: Error | null;
  loading: boolean;
  refresh: () => void;
}

export function useCSILatest({
  intervalMs = 2000,
  includeCSI = false,
}: UseCSILatestOptions = {}): UseCSILatestResult {
  const [data, setData]     = useState<CSILatestResponse | null>(null);
  const [error, setError]   = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const fetch = useCallback(async () => {
    try {
      const res = await getLatestCSI(includeCSI);
      if (mountedRef.current) { setData(res); setError(null); }
    } catch (e) {
      if (mountedRef.current) setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [includeCSI]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();
    const id = setInterval(fetch, intervalMs);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [fetch, intervalMs]);

  return { data, error, loading, refresh: fetch };
}
