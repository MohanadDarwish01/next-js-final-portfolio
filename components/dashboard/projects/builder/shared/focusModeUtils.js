export const FOCUS_MODE_PARAM_ON = '1';
export const FOCUS_MODE_PARAM_OFF = '0';

/**
 * Strictly parses a raw URL `?focus=` value into a boolean.
 * Only `'1'` enables Focus Mode; omitted, `'0'`, or invalid values return false.
 */
export function parseFocusParam(raw) {
  if (raw === null || raw === undefined) return false;
  return String(raw).trim() === FOCUS_MODE_PARAM_ON;
}

/**
 * Formats Focus Mode boolean into its canonical URL query value.
 * Returns null when disabled so default is omitted from URLs.
 */
export function formatFocusParam(enabled) {
  return enabled ? FOCUS_MODE_PARAM_ON : null;
}

/**
 * Derives effective panel visibility from user preferences and Focus Mode state
 * without mutating the underlying preferences.
 * Below desktop (`isDesktop === false`), Focus Mode is ignored.
 */
export function resolveEffectivePanelVisibility({
  desktopLibraryOpen = true,
  desktopInspectorOpen = true,
  focusMode = false,
  isDesktop = true,
} = {}) {
  const effectiveFocusMode = Boolean(isDesktop && focusMode);
  return {
    effectiveFocusMode,
    effectiveLibraryOpen: Boolean(desktopLibraryOpen) && !effectiveFocusMode,
    effectiveInspectorOpen: Boolean(desktopInspectorOpen) && !effectiveFocusMode,
  };
}

/**
 * Resolves panel preference and Focus Mode transitions when the user explicitly
 * requests opening or toggling a desktop panel.
 *
 * - If Focus Mode is active, requesting Library exits Focus Mode and ensures
 *   Library is open while preserving the user's Inspector preference (and vice versa).
 * - When Focus Mode is inactive, toggling flips the requested panel's preference.
 */
export function resolveExplicitPanelAction({
  panel,
  action = 'toggle',
  desktopLibraryOpen = true,
  desktopInspectorOpen = true,
  focusMode = false,
}) {
  if (panel === 'library') {
    if (focusMode) {
      return {
        nextFocusMode: false,
        nextLibraryOpen: true,
        nextInspectorOpen: Boolean(desktopInspectorOpen),
      };
    }
    return {
      nextFocusMode: false,
      nextLibraryOpen: action === 'open' ? true : !desktopLibraryOpen,
      nextInspectorOpen: Boolean(desktopInspectorOpen),
    };
  }

  if (panel === 'inspector') {
    if (focusMode) {
      return {
        nextFocusMode: false,
        nextLibraryOpen: Boolean(desktopLibraryOpen),
        nextInspectorOpen: true,
      };
    }
    return {
      nextFocusMode: false,
      nextLibraryOpen: Boolean(desktopLibraryOpen),
      nextInspectorOpen: action === 'open' ? true : !desktopInspectorOpen,
    };
  }

  return {
    nextFocusMode: Boolean(focusMode),
    nextLibraryOpen: Boolean(desktopLibraryOpen),
    nextInspectorOpen: Boolean(desktopInspectorOpen),
  };
}
