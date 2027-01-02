import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFocusParam,
  parseFocusParam,
  resolveEffectivePanelVisibility,
  resolveExplicitPanelAction,
} from '../shared/focusModeUtils.js';

test('parseFocusParam and formatFocusParam strictly handle 1, 0, and invalid values', () => {
  assert.equal(parseFocusParam(undefined), false);
  assert.equal(parseFocusParam(null), false);
  assert.equal(parseFocusParam(''), false);
  assert.equal(parseFocusParam('0'), false);
  assert.equal(parseFocusParam('true'), false);
  assert.equal(parseFocusParam('abc'), false);
  assert.equal(parseFocusParam('1'), true);
  assert.equal(parseFocusParam(' 1 '), true);

  assert.equal(formatFocusParam(false), null);
  assert.equal(formatFocusParam(true), '1');
});

test('resolveEffectivePanelVisibility restores all 4 panel configurations and ignores focus below desktop', () => {
  const configs = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ];

  for (const [lib, insp] of configs) {
    // Entering Focus Mode hides both on desktop
    assert.deepEqual(
      resolveEffectivePanelVisibility({
        desktopLibraryOpen: lib,
        desktopInspectorOpen: insp,
        focusMode: true,
        isDesktop: true,
      }),
      {
        effectiveFocusMode: true,
        effectiveLibraryOpen: false,
        effectiveInspectorOpen: false,
      },
    );

    // Exiting Focus Mode restores exact configuration
    assert.deepEqual(
      resolveEffectivePanelVisibility({
        desktopLibraryOpen: lib,
        desktopInspectorOpen: insp,
        focusMode: false,
        isDesktop: true,
      }),
      {
        effectiveFocusMode: false,
        effectiveLibraryOpen: lib,
        effectiveInspectorOpen: insp,
      },
    );

    // Below desktop, Focus Mode is ignored
    assert.deepEqual(
      resolveEffectivePanelVisibility({
        desktopLibraryOpen: lib,
        desktopInspectorOpen: insp,
        focusMode: true,
        isDesktop: false,
      }),
      {
        effectiveFocusMode: false,
        effectiveLibraryOpen: lib,
        effectiveInspectorOpen: insp,
      },
    );
  }
});

test('resolveExplicitPanelAction exits Focus Mode, opens requested panel, and preserves other preference', () => {
  // Requesting Library in Focus Mode when Inspector was closed
  assert.deepEqual(
    resolveExplicitPanelAction({
      panel: 'library',
      action: 'toggle',
      desktopLibraryOpen: true,
      desktopInspectorOpen: false,
      focusMode: true,
    }),
    {
      nextFocusMode: false,
      nextLibraryOpen: true,
      nextInspectorOpen: false,
    },
  );

  // Requesting Inspector in Focus Mode when Library was open and Inspector was closed
  assert.deepEqual(
    resolveExplicitPanelAction({
      panel: 'inspector',
      action: 'open',
      desktopLibraryOpen: true,
      desktopInspectorOpen: false,
      focusMode: true,
    }),
    {
      nextFocusMode: false,
      nextLibraryOpen: true,
      nextInspectorOpen: true,
    },
  );

  // Normal toggle outside Focus Mode
  assert.deepEqual(
    resolveExplicitPanelAction({
      panel: 'library',
      action: 'toggle',
      desktopLibraryOpen: true,
      desktopInspectorOpen: true,
      focusMode: false,
    }),
    {
      nextFocusMode: false,
      nextLibraryOpen: false,
      nextInspectorOpen: true,
    },
  );
});
