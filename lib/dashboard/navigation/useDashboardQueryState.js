'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  buildResetSearchParams,
  buildUpdatedSearchParams,
  cloneSearchParams,
  getCanonicalQueryPatch,
  parseQueryState,
  serializeRelativeUrl,
} from './dashboardQueryUtils';

/**
 * Reads the latest browser location at execution time so rapid sequential
 * updates do not lose earlier query changes made in the same tick/frame.
 *
 * @param {string | null | undefined} fallbackPathname
 * @param {URLSearchParams | { toString: () => string } | null | undefined} fallbackSearchParams
 * @returns {{ pathname: string, search: string, hash: string }}
 */
function readLiveBrowserLocation(fallbackPathname, fallbackSearchParams) {
  if (typeof window !== 'undefined' && window.location) {
    return {
      pathname: window.location.pathname || fallbackPathname || '/',
      search: window.location.search || '',
      hash: window.location.hash || '',
    };
  }

  return {
    pathname: fallbackPathname || '/',
    search: fallbackSearchParams ? fallbackSearchParams.toString() : '',
    hash: '',
  };
}

/**
 * Reusable Next.js App Router hook for synchronizing Dashboard UI state
 * with URL query parameters via Native History API (replaceState / pushState).
 *
 * Requirements for callers:
 * - Wrap the consuming client component in a <Suspense> boundary when used in
 *   routes under Next.js `cacheComponents: true` / App Router prerendering.
 * - Keep `schema` stable (e.g. module-level constant or memoized object).
 *
 * @param {Record<string, object>} schema
 * @param {object} [options]
 * @param {'replace' | 'push'} [options.defaultHistory='replace']
 * @param {boolean} [options.omitDefaults=true]
 * @returns {object}
 */
export function useDashboardQueryState(schema, options = {}) {
  const { defaultHistory = 'replace', omitDefaults = true } = options;

  const searchParams = useSearchParams();
  const pathname = usePathname();

  const pendingTimersRef = useRef(new Map());
  const navigationEpochRef = useRef(0);

  const values = useMemo(
    () => parseQueryState(searchParams, schema),
    [searchParams, schema],
  );

  const cancelPendingKey = useCallback((key) => {
    const timers = pendingTimersRef.current;
    if (timers.has(key)) {
      clearTimeout(timers.get(key));
      timers.delete(key);
    }
  }, []);

  const cancelPendingUpdates = useCallback(() => {
    const timers = pendingTimersRef.current;
    for (const timerId of timers.values()) {
      clearTimeout(timerId);
    }
    timers.clear();
  }, []);

  // Cancel pending debounced writes on pathname change or unmount.
  useEffect(() => {
    navigationEpochRef.current += 1;
    cancelPendingUpdates();
    return () => {
      cancelPendingUpdates();
    };
  }, [pathname, cancelPendingUpdates]);

  // Cancel pending debounced writes when the user navigates via browser Back/Forward.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handlePopState = () => {
      navigationEpochRef.current += 1;
      cancelPendingUpdates();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [cancelPendingUpdates]);

  const applyHistoryUpdate = useCallback(
    (buildNextParams, historyMode = defaultHistory) => {
      if (typeof window === 'undefined' || !window.history) {
        return false;
      }

      const live = readLiveBrowserLocation(pathname, searchParams);
      const currentParams = cloneSearchParams(live.search);
      const nextParams = buildNextParams(currentParams);

      const currentUrl = serializeRelativeUrl(live.pathname, currentParams, live.hash);
      const nextUrl = serializeRelativeUrl(live.pathname, nextParams, live.hash);

      if (currentUrl === nextUrl) {
        return false;
      }

      if (historyMode === 'push') {
        window.history.pushState(null, '', nextUrl);
      } else {
        window.history.replaceState(null, '', nextUrl);
      }

      return true;
    },
    [pathname, searchParams, defaultHistory],
  );

  const setParams = useCallback(
    (patch, updateOptions = {}) => {
      const keys = Object.keys(patch || {});
      for (const key of keys) {
        cancelPendingKey(key);
      }
      navigationEpochRef.current += 1;

      const historyMode = updateOptions.history ?? defaultHistory;
      return applyHistoryUpdate(
        (currentParams) =>
          buildUpdatedSearchParams(currentParams, patch, {
            schema,
            omitDefaults,
          }),
        historyMode,
      );
    },
    [applyHistoryUpdate, cancelPendingKey, defaultHistory, omitDefaults, schema],
  );

  const setParam = useCallback(
    (key, value, updateOptions = {}) => {
      const fieldHistory = schema?.[key]?.history;
      const historyMode = updateOptions.history ?? fieldHistory ?? defaultHistory;
      return setParams({ [key]: value }, { history: historyMode });
    },
    [defaultHistory, schema, setParams],
  );

  const removeParams = useCallback(
    (keys, updateOptions = {}) => {
      const patch = {};
      for (const key of keys || []) {
        patch[key] = null;
      }
      return setParams(patch, updateOptions);
    },
    [setParams],
  );

  const removeParam = useCallback(
    (key, updateOptions = {}) => removeParams([key], updateOptions),
    [removeParams],
  );

  const resetParams = useCallback(
    (keys, updateOptions = {}) => {
      cancelPendingUpdates();
      navigationEpochRef.current += 1;

      const targetKeys = Array.isArray(keys) ? keys : Object.keys(schema || {});
      const historyMode = updateOptions.history ?? defaultHistory;

      return applyHistoryUpdate(
        (currentParams) =>
          buildResetSearchParams(currentParams, targetKeys, schema, {
            omitDefaults,
          }),
        historyMode,
      );
    },
    [applyHistoryUpdate, cancelPendingUpdates, defaultHistory, omitDefaults, schema],
  );

  const scheduleParam = useCallback(
    (key, value, scheduleOptions = {}) => {
      const {
        delayMs = 250,
        history = 'replace',
      } = scheduleOptions;

      cancelPendingKey(key);

      const scheduledEpoch = navigationEpochRef.current;
      const expectedPathname =
        typeof window !== 'undefined' && window.location
          ? window.location.pathname
          : pathname;

      const timerId = setTimeout(() => {
        pendingTimersRef.current.delete(key);

        if (navigationEpochRef.current !== scheduledEpoch) {
          return;
        }
        if (
          typeof window !== 'undefined' &&
          window.location &&
          window.location.pathname !== expectedPathname
        ) {
          return;
        }

        applyHistoryUpdate(
          (currentParams) =>
            buildUpdatedSearchParams(currentParams, { [key]: value }, {
              schema,
              omitDefaults,
            }),
          history,
        );
      }, Math.max(0, delayMs));

      pendingTimersRef.current.set(key, timerId);
    },
    [applyHistoryUpdate, cancelPendingKey, omitDefaults, pathname, schema],
  );

  const canonicalize = useCallback(
    (canonicalizeOptions = {}) => {
      const { keys, history = 'replace' } = canonicalizeOptions;
      const live = readLiveBrowserLocation(pathname, searchParams);
      const { needsUpdate, patch } = getCanonicalQueryPatch(live.search, schema, {
        keys,
        omitDefaults,
      });

      if (!needsUpdate) {
        return false;
      }

      return applyHistoryUpdate(
        (currentParams) =>
          buildUpdatedSearchParams(currentParams, patch, {
            schema,
            omitDefaults,
          }),
        history,
      );
    },
    [applyHistoryUpdate, omitDefaults, pathname, schema, searchParams],
  );

  return {
    values,
    searchParams,
    pathname,
    setParam,
    setParams,
    removeParam,
    removeParams,
    resetParams,
    scheduleParam,
    cancelPendingUpdates,
    canonicalize,
  };
}
