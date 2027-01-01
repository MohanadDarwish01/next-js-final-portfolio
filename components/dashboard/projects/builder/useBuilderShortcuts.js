'use client';

import { useEffect, useRef } from 'react';

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/**
 * Returns true when the event target is a form control or contentEditable region
 * where typing / navigation keys should not be hijacked by builder shortcuts.
 */
export function isEditableTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  if (EDITABLE_TAGS.has(tag)) return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')) {
    return true;
  }
  return false;
}

/**
 * Pure shortcut matcher for the Project Builder.
 * Returns `{ action, preventDefault }` or `null` when no shortcut applies.
 */
export function resolveBuilderShortcut(
  event,
  {
    enabled = true,
    blockMutationsDisabled = false,
    selectedBlockId = null,
  } = {}
) {
  if (!enabled || !event) return null;

  const key = typeof event.key === 'string' ? event.key : '';
  const lowerKey = key.toLowerCase();
  const hasMod = Boolean(event.metaKey || event.ctrlKey);
  const editable = isEditableTarget(event.target);

  // Cmd/Ctrl + S: Save (allowed even while focused in an input/textarea)
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 's') {
    return { action: 'save', preventDefault: true };
  }

  // All remaining shortcuts are suppressed while typing in form fields
  if (editable) return null;

  // Cmd/Ctrl + D: Duplicate selected block
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'd') {
    if (!selectedBlockId || blockMutationsDisabled) return null;
    return { action: 'duplicate', preventDefault: true };
  }

  // Alt + ArrowUp / ArrowDown: Reorder selected block earlier / later
  if (event.altKey && !hasMod && !event.shiftKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
    if (!selectedBlockId || blockMutationsDisabled) return null;
    return {
      action: key === 'ArrowUp' ? 'move_earlier' : 'move_later',
      preventDefault: true,
    };
  }

  // Plain ArrowUp / ArrowDown: Select adjacent block
  if (!hasMod && !event.altKey && !event.shiftKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
    return {
      action: key === 'ArrowUp' ? 'select_prev' : 'select_next',
      preventDefault: true,
    };
  }

  // Delete / Backspace: Request removal of selected block
  if (!hasMod && !event.altKey && !event.shiftKey && (key === 'Delete' || key === 'Backspace')) {
    if (!selectedBlockId || blockMutationsDisabled) return null;
    return { action: 'remove', preventDefault: true };
  }

  // Cmd/Ctrl + Z: Undo block change
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'z') {
    if (blockMutationsDisabled) return null;
    return { action: 'undo', preventDefault: true };
  }

  // Cmd/Ctrl + Shift + Z or Ctrl + Y: Redo block change
  if (
    (hasMod && !event.altKey && event.shiftKey && lowerKey === 'z') ||
    (event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && lowerKey === 'y')
  ) {
    if (blockMutationsDisabled) return null;
    return { action: 'redo', preventDefault: true };
  }

  // Cmd/Ctrl + P: Toggle project preview
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'p') {
    return { action: 'toggle_preview', preventDefault: true };
  }

  // Cmd/Ctrl + B: Toggle left Block Library panel
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'b') {
    return { action: 'toggle_library', preventDefault: true };
  }

  // Cmd/Ctrl + \: Toggle right Inspector panel
  if (hasMod && !event.altKey && !event.shiftKey && key === '\\') {
    return { action: 'toggle_inspector', preventDefault: true };
  }

  // Alt + 1..4: Switch Inspector tabs
  if (event.altKey && !hasMod && !event.shiftKey && ['1', '2', '3', '4'].includes(key)) {
    return { action: 'switch_tab', tabIndex: Number(key) - 1, preventDefault: true };
  }

  // ? or Cmd/Ctrl + /: Toggle shortcuts modal
  if (
    (key === '?' && !hasMod && !event.altKey) ||
    (hasMod && !event.altKey && !event.shiftKey && key === '/')
  ) {
    return { action: 'toggle_shortcuts', preventDefault: true };
  }

  // Escape: Deselect current block (unless inside a dialog or open listbox/menu)
  if (!hasMod && !event.altKey && !event.shiftKey && key === 'Escape') {
    if (!selectedBlockId) return null;
    if (
      typeof event.target?.closest === 'function' &&
      event.target.closest('[role="dialog"], [role="listbox"]')
    ) {
      return null;
    }
    if (typeof document !== 'undefined' && document.querySelector('[role="listbox"]')) {
      return null;
    }
    return { action: 'deselect', preventDefault: false };
  }

  return null;
}

/**
 * Registers global keyboard shortcuts for the Studio Project Builder.
 */
export function useBuilderShortcuts({
  enabled = true,
  blockMutationsDisabled = false,
  selectedBlockId = null,
  onSave,
  onDuplicateSelected,
  onMoveSelected,
  onRequestRemoveSelected,
  onSelectAdjacentBlock,
  onDeselectBlock,
  onUndo,
  onRedo,
  onToggleShortcuts,
  onTogglePreview,
  onToggleLibrary,
  onToggleInspector,
  onSwitchInspectorTab,
}) {
  const latestRef = useRef({
    enabled,
    blockMutationsDisabled,
    selectedBlockId,
    onSave,
    onDuplicateSelected,
    onMoveSelected,
    onRequestRemoveSelected,
    onSelectAdjacentBlock,
    onDeselectBlock,
    onUndo,
    onRedo,
    onToggleShortcuts,
    onTogglePreview,
    onToggleLibrary,
    onToggleInspector,
    onSwitchInspectorTab,
  });

  useEffect(() => {
    latestRef.current = {
      enabled,
      blockMutationsDisabled,
      selectedBlockId,
      onSave,
      onDuplicateSelected,
      onMoveSelected,
      onRequestRemoveSelected,
      onSelectAdjacentBlock,
      onDeselectBlock,
      onUndo,
      onRedo,
      onToggleShortcuts,
      onTogglePreview,
      onToggleLibrary,
      onToggleInspector,
      onSwitchInspectorTab,
    };
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      const current = latestRef.current;
      const match = resolveBuilderShortcut(event, {
        enabled: current.enabled,
        blockMutationsDisabled: current.blockMutationsDisabled,
        selectedBlockId: current.selectedBlockId,
      });
      if (!match) return;

      if (match.preventDefault && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }

      switch (match.action) {
        case 'save':
          current.onSave?.();
          break;
        case 'duplicate':
          current.onDuplicateSelected?.();
          break;
        case 'move_earlier':
          current.onMoveSelected?.(-1);
          break;
        case 'move_later':
          current.onMoveSelected?.(1);
          break;
        case 'select_prev':
          current.onSelectAdjacentBlock?.(-1);
          break;
        case 'select_next':
          current.onSelectAdjacentBlock?.(1);
          break;
        case 'remove':
          current.onRequestRemoveSelected?.();
          break;
        case 'deselect':
          current.onDeselectBlock?.();
          break;
        case 'undo':
          current.onUndo?.();
          break;
        case 'redo':
          current.onRedo?.();
          break;
        case 'toggle_shortcuts':
          current.onToggleShortcuts?.();
          break;
        case 'toggle_preview':
          current.onTogglePreview?.();
          break;
        case 'toggle_library':
          current.onToggleLibrary?.();
          break;
        case 'toggle_inspector':
          current.onToggleInspector?.();
          break;
        case 'switch_tab':
          current.onSwitchInspectorTab?.(match.tabIndex);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
