'use client';

import { useCallback, useRef, useState } from 'react';
import {
  createHistoryState,
  finalizeHistoryGroup,
  recordHistoryTransaction,
  stepHistoryRedo,
  stepHistoryUndo,
} from './editorHistoryUtils';

/**
 * Unified local editor history hook.
 * Uses a ref as synchronous source of truth so rapid sequential transactions,
 * undo, and redo never suffer from stale closures or passive effect races.
 */
export function useEditorHistory(initialState) {
  const [initialHistory] = useState(() => createHistoryState(initialState));
  const historyRef = useRef(initialHistory);

  const [counts, setCounts] = useState({ past: 0, future: 0 });

  const syncCounts = useCallback((nextHistory) => {
    setCounts((prev) =>
      prev.past === nextHistory.past.length &&
      prev.future === nextHistory.future.length
        ? prev
        : {
            past: nextHistory.past.length,
            future: nextHistory.future.length,
          }
    );
  }, []);

  const recordTransaction = useCallback(
    (nextState, meta = {}, options = {}) => {
      const nextHistory = recordHistoryTransaction(
        historyRef.current,
        nextState,
        meta,
        options
      );
      if (nextHistory !== historyRef.current) {
        historyRef.current = nextHistory;
        syncCounts(nextHistory);
      }
    },
    [syncCounts]
  );

  const finalizeGroup = useCallback(() => {
    const nextHistory = finalizeHistoryGroup(historyRef.current);
    if (nextHistory !== historyRef.current) {
      historyRef.current = nextHistory;
    }
  }, []);

  const undo = useCallback(
    (currentState, mediaCheckOptions = {}) => {
      const result = stepHistoryUndo(
        historyRef.current,
        currentState,
        mediaCheckOptions
      );
      if (result.applied) {
        historyRef.current = result.history;
        syncCounts(result.history);
      }
      return result;
    },
    [syncCounts]
  );

  const redo = useCallback(
    (currentState, mediaCheckOptions = {}) => {
      const result = stepHistoryRedo(
        historyRef.current,
        currentState,
        mediaCheckOptions
      );
      if (result.applied) {
        historyRef.current = result.history;
        syncCounts(result.history);
      }
      return result;
    },
    [syncCounts]
  );

  const resetHistory = useCallback(
    (nextState) => {
      const nextHistory = createHistoryState(nextState);
      historyRef.current = nextHistory;
      syncCounts(nextHistory);
    },
    [syncCounts]
  );

  return {
    canUndo: counts.past > 0,
    canRedo: counts.future > 0,
    undoCount: counts.past,
    redoCount: counts.future,
    recordTransaction,
    finalizeGroup,
    undo,
    redo,
    resetHistory,
  };
}
