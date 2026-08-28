import { useState, useEffect, useRef, useCallback } from "react";
import type { CalibrationStatusResponse } from "../types/Calibration";
import {
  getCalibrationStatus,
  startCalibration,
  stopCalibration,
} from "../services/calibrationApi";

const POLL_INTERVAL_CALIBRATING = 1500; // fast poll while calibrating
const POLL_INTERVAL_IDLE = 10000; // slow poll otherwise

// interface UseCalibrationResult {
//   status: CalibrationStatusResponse | null;
//   loading: boolean;
//   error: string | null;
//   starting: number | null;
//   stopping: number | null;
//   triggerStart: (node_id: number, duration_seconds: number) => Promise<void>;
//   triggerStop: (node_id: number) => Promise<void>;
//   refresh: () => void;
// }
interface UseCalibrationResult {
  status: CalibrationStatusResponse | null;
  loading: boolean;
  error: string | null;
  starting: number | null;
  stopping: number | null;

  triggerStart: (node_id: number, duration_seconds: number) => Promise<void>;
  triggerStartAll: (
    node_ids: number[],
    duration_seconds: number,
  ) => Promise<void>;
  triggerStop: (node_id: number) => Promise<void>;
  refresh: () => void;
}

export function useCalibration(): UseCalibrationResult {
  const [status, setStatus] = useState<CalibrationStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState<number | null>(null);
  const [stopping, setStopping] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const isCalibrating =
    status?.nodes.some((n) => n.status === "calibrating") ?? false;

  const fetchStatus = useCallback(async () => {
    try {
      const res = await getCalibrationStatus();
      if (!mountedRef.current) return;
      setStatus(res);
      setError(null);
    } catch (e) {
      if (!mountedRef.current) return;
      setError(
        e instanceof Error ? e.message : "Failed to fetch calibration status",
      );
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  // Schedule next poll — faster when calibrating
  const schedulePoll = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(
      async () => {
        await fetchStatus();
        if (mountedRef.current) schedulePoll();
      },
      isCalibrating ? POLL_INTERVAL_CALIBRATING : POLL_INTERVAL_IDLE,
    );
  }, [fetchStatus, isCalibrating]);

  useEffect(() => {
    mountedRef.current = true;
    fetchStatus().then(() => schedulePoll());
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-schedule when calibrating state changes
  useEffect(() => {
    schedulePoll();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [schedulePoll]);

    /*
   * ============================================================
   * Start calibration for ONE node
   * ============================================================
   */
  const triggerStart = useCallback(
    async (
      node_id: number,
      duration_seconds: number
    ) => {
      setStarting(node_id);
      setError(null);

      try {
        const res = await startCalibration(
          node_id,
          duration_seconds
        );

        if (mountedRef.current) {
          setStatus(res);
        }
      } catch (e) {
        if (mountedRef.current) {
          setError(
            e instanceof Error
              ? e.message
              : 'Failed to start calibration'
          );
        }
      } finally {
        if (mountedRef.current) {
          setStarting(null);
        }
      }
    },
    []
  );

  /*
   * ============================================================
   *Start calibration for MULTIPLE nodes
   *
   * The backend API remains:
   *
   * POST /api/calibration/start
   *
   * {
   *   "node_id": 2,
   *   "duration": 20
   * }
   *
   * For "All Nodes", this function simply calls the same
   * API once for every node.
   * ============================================================
   */
  const triggerStartAll = useCallback(
    async (
      node_ids: number[],
      duration_seconds: number
    ) => {
      if (node_ids.length === 0) {
        return;
      }

      setError(null);

      try {
        /*
         * We call the API for every node.
         *
         * Example:
         *
         * Node 2:
         * POST /api/calibration/start
         * { node_id: 2, duration: 20 }
         *
         * Node 3:
         * POST /api/calibration/start
         * { node_id: 3, duration: 20 }
         */

        for (const node_id of node_ids) {
          if (!mountedRef.current) return;

          setStarting(node_id);

          await startCalibration(
            node_id,
            duration_seconds
          );
        }

        /*
         * After all nodes have been started,
         * fetch the latest status once.
         *
         * This avoids having multiple API responses
         * overwrite each other in React state.
         */
        if (mountedRef.current) {
          setStarting(null);
          await fetchStatus();
        }
      } catch (e) {
        if (mountedRef.current) {
          setError(
            e instanceof Error
              ? e.message
              : 'Failed to start calibration'
          );
        }
      } finally {
        if (mountedRef.current) {
          setStarting(null);
        }
      }
    },
    [fetchStatus]
  );

  /*
   * ============================================================
   * EXISTING: Stop calibration
   * ============================================================
   */
  const triggerStop = useCallback(
    async (node_id: number) => {
      setStopping(node_id);
      setError(null);

      try {
        const res = await stopCalibration(node_id);

        if (mountedRef.current) {
          setStatus(res);
        }
      } catch (e) {
        if (mountedRef.current) {
          setError(
            e instanceof Error
              ? e.message
              : 'Failed to stop calibration'
          );
        }
      } finally {
        if (mountedRef.current) {
          setStopping(null);
        }
      }
    },
    []
  );

  return {
    status,
    loading,
    error,
    starting,
    stopping,

    // Existing single-node start
    triggerStart,

    // multiple/all-node start
    triggerStartAll,

    triggerStop,

    refresh: fetchStatus,
  };
}