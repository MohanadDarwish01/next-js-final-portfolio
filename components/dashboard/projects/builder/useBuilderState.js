'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildStateSnapshot,
  createEmptyProjectState,
  extractServerMetadata,
  hydrateProjectState,
} from './builderSerializer.js';

/**
 * Pure state-transition helpers (tested directly in Node without React DOM).
 */
export function createInitialBuilderControl(initialProject = null, options = {}) {
  const { isNew = false } = options;
  const sourceProject = isNew ? null : initialProject;
  const hydrated = sourceProject
    ? hydrateProjectState(sourceProject)
    : createEmptyProjectState();

  return {
    state: hydrated,
    baselineState: hydrated,
    savedSnapshot: buildStateSnapshot(hydrated),
    serverMeta: extractServerMetadata(sourceProject),
    createdProjectId: isNew ? null : (sourceProject?.id ?? null),
    partialSavePending: false,
  };
}

export function computeIsDirty(state, savedSnapshot, thumbnailFile = null) {
  return buildStateSnapshot(state) !== savedSnapshot || Boolean(thumbnailFile);
}

/**
 * Deterministic save target resolver.
 * Ensures a fresh New Project session always creates a new project,
 * while only a partial-save retry within the SAME session targets `createdProjectId`.
 */
export function resolveSaveTarget({ isNew, projectId, createdProjectId }) {
  if (!isNew) {
    return {
      mode: 'update',
      isEffectiveNew: false,
      targetProjectId: projectId,
    };
  }

  if (createdProjectId) {
    return {
      mode: 'recover_created',
      isEffectiveNew: false,
      targetProjectId: createdProjectId,
    };
  }

  return {
    mode: 'create',
    isEffectiveNew: true,
    targetProjectId: null,
  };
}

/**
 * Manages builder state initialized strictly once per stable session key.
 * Background refetches and gallery mutations never overwrite unsaved local edits.
 */
export function useBuilderState(initialProject = null, options = {}) {
  const { isNew = false } = options;
  const [initialControl] = useState(() =>
    createInitialBuilderControl(initialProject, { isNew })
  );

  const [state, setState] = useState(initialControl.state);
  const [baselineState, setBaselineState] = useState(initialControl.baselineState);
  const [savedSnapshot, setSavedSnapshot] = useState(initialControl.savedSnapshot);
  const [serverMeta, setServerMeta] = useState(initialControl.serverMeta);
  const [createdProjectId, setCreatedProjectId] = useState(initialControl.createdProjectId);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [partialSavePending, setPartialSavePending] = useState(false);

  const inFlightRef = useRef(null);

  const currentSnapshot = useMemo(() => buildStateSnapshot(state), [state]);
  const isDirty = useMemo(
    () => currentSnapshot !== savedSnapshot || Boolean(thumbnailFile),
    [currentSnapshot, savedSnapshot, thumbnailFile]
  );

  const blocksDirty = useMemo(
    () => JSON.stringify(state.blocks) !== JSON.stringify(baselineState.blocks),
    [state.blocks, baselineState.blocks]
  );

  const markSaveStarted = useCallback(
    (overridePublished = undefined) => {
      const targetState =
        typeof overridePublished === 'boolean'
          ? { ...state, is_published: overridePublished }
          : state;
      inFlightRef.current = {
        submittedSnapshot: buildStateSnapshot(targetState),
        submittedState: targetState,
        hadThumbnailFile: Boolean(thumbnailFile),
      };
    },
    [state, thumbnailFile]
  );

  const markSaveSucceeded = useCallback((serverProject = null, options = {}) => {
    const { overridePublished = undefined } = options;
    const inFlight = inFlightRef.current;
    inFlightRef.current = null;

    setPartialSavePending(false);
    setThumbnailFile(null);

    if (serverProject) {
      setServerMeta(extractServerMetadata(serverProject));
      if (serverProject.id) {
        setCreatedProjectId(serverProject.id);
      }
      const hydrated = hydrateProjectState(serverProject);
      setBaselineState(hydrated);
      // Use submittedSnapshot if available so edits made while save was in-flight stay dirty
      setSavedSnapshot(inFlight ? inFlight.submittedSnapshot : buildStateSnapshot(hydrated));
    } else if (inFlight) {
      setBaselineState(inFlight.submittedState);
      setSavedSnapshot(inFlight.submittedSnapshot);
    }

    if (typeof overridePublished === 'boolean') {
      setState((prev) => ({ ...prev, is_published: overridePublished }));
    }
  }, []);

  /**
   * Called when Step 1 of a two-step save succeeded (e.g., thumbnail uploaded or draft created)
   * but Step 2 failed. Keeps unsaved edits dirty and records partial progress for safe retry.
   */
  const markPartialSaveSucceeded = useCallback(({
    persistedProject = null,
    clearThumbnail = false,
    newProjectId = null,
  } = {}) => {
    inFlightRef.current = null;
    setPartialSavePending(true);

    if (clearThumbnail) {
      setThumbnailFile(null);
    }
    if (newProjectId) {
      setCreatedProjectId(newProjectId);
    }
    if (persistedProject) {
      setServerMeta(extractServerMetadata(persistedProject));
      const hydrated = hydrateProjectState(persistedProject);
      setBaselineState(hydrated);
      // Only update savedSnapshot if it matches what was actually persisted on server;
      // remaining unpersisted edits in `state` stay dirty automatically!
      setSavedSnapshot(buildStateSnapshot(hydrated));
    }
  }, []);

  const markSaveFailed = useCallback(() => {
    inFlightRef.current = null;
  }, []);

  // Warn user before closing/refreshing browser tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  return {
    state,
    setState,
    baselineState,
    serverMeta,
    createdProjectId,
    thumbnailFile,
    setThumbnailFile,
    isDirty,
    blocksDirty,
    partialSavePending,
    markSaveStarted,
    markSaveSucceeded,
    markPartialSaveSucceeded,
    markSaveFailed,
  };
}
