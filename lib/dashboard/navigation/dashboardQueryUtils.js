/**
 * Pure, dependency-free URL query parameter utilities for Studio Dashboard routes.
 *
 * Designed to be:
 * - Framework-agnostic and testable in Node without a browser/DOM
 * - Safe with UTF-8 / Arabic strings via standard URLSearchParams
 * - Non-mutating (clones URLSearchParams on every update)
 * - Unrelated-parameter preserving (including repeated unrelated parameters)
 */

const SAFE_INT_PATTERN = /^\d+$/;

/**
 * Extracts a single raw string value from a parameter input.
 * For repeated parameters, the first value wins.
 *
 * @param {string | string[] | null | undefined} raw
 * @returns {string | null}
 */
function extractFirstRawValue(raw) {
  if (raw === null || raw === undefined) return null;
  if (Array.isArray(raw)) {
    return raw.length > 0 && raw[0] !== null && raw[0] !== undefined
      ? String(raw[0])
      : null;
  }
  return String(raw);
}

/**
 * Parses an enum query parameter against an allowlist.
 * Missing, empty, or invalid values fall back to defaultValue.
 *
 * @template T
 * @param {string | string[] | null | undefined} raw
 * @param {readonly T[]} allowedValues
 * @param {T} defaultValue
 * @returns {T}
 */
export function parseEnumParam(raw, allowedValues, defaultValue) {
  const value = extractFirstRawValue(raw);
  if (value === null || value === '') {
    return defaultValue;
  }
  if (Array.isArray(allowedValues) && allowedValues.includes(value)) {
    return value;
  }
  return defaultValue;
}

/**
 * Parses a string query parameter with optional trimming and length limits.
 * Relies on standard URLSearchParams decoding (no double-decoding).
 *
 * @param {string | string[] | null | undefined} raw
 * @param {object} [options]
 * @param {string} [options.defaultValue='']
 * @param {boolean} [options.trim=false]
 * @param {number | null} [options.maxLength=null]
 * @param {boolean} [options.allowEmpty=true]
 * @returns {string}
 */
export function parseStringParam(raw, options = {}) {
  const {
    defaultValue = '',
    trim = false,
    maxLength = null,
    allowEmpty = true,
  } = options;

  const extracted = extractFirstRawValue(raw);
  if (extracted === null) {
    return defaultValue;
  }

  let value = trim ? extracted.trim() : extracted;

  if (typeof maxLength === 'number' && maxLength > 0 && value.length > maxLength) {
    value = value.slice(0, maxLength);
  }

  if (!allowEmpty && value === '') {
    return defaultValue;
  }

  return value;
}

/**
 * Parses a positive integer query parameter (e.g., pagination page number).
 * Rejects floats, negative numbers, non-numeric suffixes, and out-of-range values.
 *
 * @param {string | string[] | null | undefined} raw
 * @param {object} [options]
 * @param {number} [options.defaultValue=1]
 * @param {number} [options.min=1]
 * @param {number} [options.max=Number.MAX_SAFE_INTEGER]
 * @returns {number}
 */
export function parsePositiveIntParam(raw, options = {}) {
  const {
    defaultValue = 1,
    min = 1,
    max = Number.MAX_SAFE_INTEGER,
  } = options;

  const extracted = extractFirstRawValue(raw);
  if (extracted === null) {
    return defaultValue;
  }

  const trimmed = extracted.trim();
  if (!SAFE_INT_PATTERN.test(trimmed)) {
    return defaultValue;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return defaultValue;
  }

  return parsed;
}

/**
 * Parses a single raw parameter value according to a declarative field schema.
 *
 * @param {string | string[] | null | undefined} raw
 * @param {object} [fieldSchema]
 * @returns {any}
 */
export function parseQueryParam(raw, fieldSchema = {}) {
  const { type = 'string' } = fieldSchema;

  if (type === 'enum') {
    const allowed = fieldSchema.allowed ?? fieldSchema.allowedValues ?? [];
    return parseEnumParam(raw, allowed, fieldSchema.defaultValue);
  }

  if (type === 'int' || type === 'positiveInt' || type === 'integer') {
    return parsePositiveIntParam(raw, {
      defaultValue: fieldSchema.defaultValue ?? 1,
      min: fieldSchema.min ?? 1,
      max: fieldSchema.max ?? Number.MAX_SAFE_INTEGER,
    });
  }

  return parseStringParam(raw, {
    defaultValue: fieldSchema.defaultValue ?? '',
    trim: Boolean(fieldSchema.trim),
    maxLength: fieldSchema.maxLength ?? null,
    allowEmpty: fieldSchema.allowEmpty ?? true,
  });
}

/**
 * Clones a URLSearchParams, ReadonlyURLSearchParams, or query string
 * into a fresh mutable URLSearchParams instance without mutating the source.
 * Preserves all repeated parameters in order.
 *
 * @param {URLSearchParams | string | { toString?: () => string, entries?: () => Iterable<[string, string]> } | null | undefined} source
 * @returns {URLSearchParams}
 */
export function cloneSearchParams(source) {
  if (!source) {
    return new URLSearchParams();
  }

  if (typeof source === 'string') {
    const normalized = source.startsWith('?') ? source.slice(1) : source;
    return new URLSearchParams(normalized);
  }

  if (typeof source.entries === 'function') {
    const clone = new URLSearchParams();
    for (const [key, value] of source.entries()) {
      clone.append(key, value);
    }
    return clone;
  }

  if (typeof source.toString === 'function') {
    return new URLSearchParams(source.toString());
  }

  return new URLSearchParams();
}

/**
 * Parses all schema-defined query parameters from a URLSearchParams-like source.
 * Repeated owned parameters resolve using the first occurrence.
 *
 * @param {URLSearchParams | string | { get: (k: string) => string | null } | null | undefined} searchParams
 * @param {Record<string, object>} schemaMap
 * @returns {Record<string, any>}
 */
export function parseQueryState(searchParams, schemaMap = {}) {
  const params =
    searchParams && typeof searchParams.get === 'function'
      ? searchParams
      : cloneSearchParams(searchParams);

  const result = {};
  for (const [key, fieldSchema] of Object.entries(schemaMap)) {
    result[key] = parseQueryParam(params.get(key), fieldSchema);
  }
  return result;
}

/**
 * Applies an atomic multi-parameter patch onto a cloned URLSearchParams instance.
 *
 * Guarantees:
 * - Original searchParams is never mutated
 * - Unrelated parameters (including repeated ones) are preserved untouched
 * - Owned parameters in the patch are normalized to a single value or removed
 * - null, undefined, empty strings (when removeEmptyString=true), and defaults
 *   (when omitDefault=true) are omitted from the resulting query string
 *
 * @param {URLSearchParams | string | object | null | undefined} currentSearchParams
 * @param {Record<string, any>} patch
 * @param {object} [options]
 * @param {Record<string, object> | null} [options.schema=null]
 * @param {boolean} [options.omitDefaults=true]
 * @param {boolean} [options.removeEmptyString=true]
 * @returns {URLSearchParams}
 */
export function buildUpdatedSearchParams(currentSearchParams, patch = {}, options = {}) {
  const {
    schema = null,
    omitDefaults = true,
    removeEmptyString = true,
  } = options;

  const next = cloneSearchParams(currentSearchParams);

  const candidateEntries = [];

  for (const [key, rawValue] of Object.entries(patch || {})) {
    if (rawValue === null || rawValue === undefined) {
      next.delete(key);
      continue;
    }

    const fieldSchema = schema && Object.prototype.hasOwnProperty.call(schema, key)
      ? schema[key]
      : null;

    let normalizedValue = rawValue;
    if (typeof normalizedValue === 'string' && fieldSchema?.trim) {
      normalizedValue = normalizedValue.trim();
    }
    if (
      typeof normalizedValue === 'string' &&
      typeof fieldSchema?.maxLength === 'number' &&
      fieldSchema.maxLength > 0 &&
      normalizedValue.length > fieldSchema.maxLength
    ) {
      normalizedValue = normalizedValue.slice(0, fieldSchema.maxLength);
    }

    if (removeEmptyString && normalizedValue === '') {
      next.delete(key);
      continue;
    }

    const stringValue = String(normalizedValue);
    const existing = next.getAll(key);
    if (existing.length !== 1 || existing[0] !== stringValue) {
      next.set(key, stringValue);
    }

    candidateEntries.push({ key, fieldSchema, normalizedValue });
  }

  for (const { key, fieldSchema, normalizedValue } of candidateEntries) {
    const rawOmit =
      fieldSchema?.omitDefault !== undefined ? fieldSchema.omitDefault : omitDefaults;
    const shouldOmitDefault =
      typeof rawOmit === 'function'
        ? Boolean(rawOmit(normalizedValue, next))
        : Boolean(rawOmit);

    if (
      shouldOmitDefault &&
      fieldSchema &&
      fieldSchema.defaultValue !== undefined &&
      normalizedValue === fieldSchema.defaultValue
    ) {
      next.delete(key);
    }
  }

  return next;
}

/**
 * Resets only the specified filter/query keys while preserving all other
 * parameters (including unrelated repeated parameters and unreset keys).
 *
 * @param {URLSearchParams | string | object | null | undefined} currentSearchParams
 * @param {readonly string[]} keysToReset
 * @param {Record<string, object> | null} [schema=null]
 * @param {object} [options]
 * @param {boolean} [options.omitDefaults=true]
 * @returns {URLSearchParams}
 */
export function buildResetSearchParams(
  currentSearchParams,
  keysToReset = [],
  schema = null,
  options = {},
) {
  const { omitDefaults = true } = options;
  const patch = {};

  for (const key of keysToReset) {
    const fieldSchema = schema && Object.prototype.hasOwnProperty.call(schema, key)
      ? schema[key]
      : null;
    const shouldOmitDefault =
      fieldSchema?.omitDefault !== undefined ? fieldSchema.omitDefault : omitDefaults;

    if (!shouldOmitDefault && fieldSchema && fieldSchema.defaultValue !== undefined) {
      patch[key] = fieldSchema.defaultValue;
    } else {
      patch[key] = null;
    }
  }

  return buildUpdatedSearchParams(currentSearchParams, patch, {
    schema,
    omitDefaults,
  });
}

/**
 * Inspects current query parameters against a schema and computes a canonical
 * patch for any invalid, empty, repeated, or default-valued owned parameters.
 *
 * Supports deferred canonicalization by limiting inspection to `options.keys`.
 * Does not mutate any URLSearchParams or browser history.
 *
 * @param {URLSearchParams | string | object | null | undefined} currentSearchParams
 * @param {Record<string, object>} schemaMap
 * @param {object} [options]
 * @param {readonly string[]} [options.keys]
 * @param {boolean} [options.omitDefaults=true]
 * @returns {{ values: Record<string, any>, patch: Record<string, any>, needsUpdate: boolean }}
 */
export function getCanonicalQueryPatch(currentSearchParams, schemaMap = {}, options = {}) {
  const params = cloneSearchParams(currentSearchParams);
  const { keys = Object.keys(schemaMap), omitDefaults = true } = options;

  const values = parseQueryState(params, schemaMap);
  const patch = {};
  let needsUpdate = false;

  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(schemaMap, key)) continue;

    const fieldSchema = schemaMap[key];
    const allRaw = params.getAll(key);
    if (allRaw.length === 0) {
      continue;
    }

    const parsed = values[key];
    const rawOmit =
      fieldSchema.omitDefault !== undefined ? fieldSchema.omitDefault : omitDefaults;
    const shouldOmitDefault =
      typeof rawOmit === 'function'
        ? Boolean(rawOmit(parsed, params))
        : Boolean(rawOmit);

    const isDefault =
      fieldSchema.defaultValue !== undefined && parsed === fieldSchema.defaultValue;
    const isEmpty = parsed === '' || parsed === null || parsed === undefined;

    const canonicalString =
      (shouldOmitDefault && isDefault) || isEmpty ? null : String(parsed);

    if (allRaw.length > 1) {
      patch[key] = canonicalString;
      needsUpdate = true;
      continue;
    }

    if (canonicalString === null) {
      patch[key] = null;
      needsUpdate = true;
      continue;
    }

    if (allRaw[0] !== canonicalString) {
      patch[key] = canonicalString;
      needsUpdate = true;
    }
  }

  return { values, patch, needsUpdate };
}

/**
 * Validates a filter value against a dynamically loaded list of valid values
 * only once the authoritative list has finished loading without errors.
 *
 * When `isAuthoritative` is false, the current value is preserved so deep links
 * are not prematurely cleared during loading or failed requests.
 *
 * @param {string | null | undefined} currentValue
 * @param {Iterable<string | number>} validValues
 * @param {object} [options]
 * @param {string} [options.defaultValue='all']
 * @param {boolean} [options.isAuthoritative=false]
 * @returns {{ value: string, isValid: boolean, shouldClean: boolean }}
 */
export function resolveAuthoritativeFilterValue(currentValue, validValues, options = {}) {
  const { defaultValue = 'all', isAuthoritative = false } = options;

  if (currentValue === defaultValue || currentValue === '' || currentValue == null) {
    return { value: defaultValue, isValid: true, shouldClean: false };
  }

  if (!isAuthoritative) {
    return { value: String(currentValue), isValid: true, shouldClean: false };
  }

  const validSet = new Set(Array.from(validValues || [], (v) => String(v)));
  const normalized = String(currentValue);
  if (validSet.has(normalized)) {
    return { value: normalized, isValid: true, shouldClean: false };
  }

  return { value: defaultValue, isValid: false, shouldClean: true };
}

/**
 * Serializes pathname, searchParams, and optional hash into a relative URL.
 *
 * @param {string} pathname
 * @param {URLSearchParams | string | null | undefined} searchParams
 * @param {string} [hash='']
 * @returns {string}
 */
export function serializeRelativeUrl(pathname, searchParams, hash = '') {
  const basePath = pathname || '/';
  const query =
    typeof searchParams === 'string'
      ? searchParams.replace(/^\?/, '')
      : searchParams
        ? searchParams.toString()
        : '';

  let normalizedHash = '';
  if (typeof hash === 'string' && hash.length > 0) {
    normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;
  }

  return `${basePath}${query ? `?${query}` : ''}${normalizedHash}`;
}

/**
 * Returns true when two URLSearchParams-like inputs produce identical
 * serialized query strings.
 *
 * @param {URLSearchParams | string | object | null | undefined} a
 * @param {URLSearchParams | string | object | null | undefined} b
 * @returns {boolean}
 */
export function areSearchParamsEqual(a, b) {
  return cloneSearchParams(a).toString() === cloneSearchParams(b).toString();
}

/**
 * Creates a cancellable debounced updater for search inputs and similar rapid edits.
 *
 * @param {(...args: any[]) => void} fn
 * @param {number} [delayMs=250]
 * @returns {{ schedule: (...args: any[]) => void, cancel: () => void, flush: () => void, isPending: () => boolean }}
 */
export function createDebouncedUpdater(fn, delayMs = 250) {
  let timerId = null;
  let lastArgs = null;

  const cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    lastArgs = null;
  };

  const flush = () => {
    if (timerId === null) return;
    const args = lastArgs || [];
    clearTimeout(timerId);
    timerId = null;
    lastArgs = null;
    fn(...args);
  };

  const schedule = (...args) => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    lastArgs = args;
    timerId = setTimeout(() => {
      const pendingArgs = lastArgs || [];
      timerId = null;
      lastArgs = null;
      fn(...pendingArgs);
    }, Math.max(0, delayMs));
  };

  const isPending = () => timerId !== null;

  return { schedule, cancel, flush, isPending };
}
