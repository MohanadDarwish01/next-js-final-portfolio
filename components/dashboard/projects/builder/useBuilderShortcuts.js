'use client';

import { useEffect, useRef } from 'react';

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isInsideInteractiveControl(target) {
  if (!target || typeof target !== 'object') return false;
  if (typeof target.closest === 'function') {
    if (
      target.closest(
        '[role="listbox"], [role="menu"], [role="tablist"], [role="slider"], [data-quick-insert-picker]'
      )
    ) {
      return true;
    }
  }
  return false;
}

function isModalContextActive(target) {
  if (
    target &&
    typeof target.closest === 'function' &&
    target.closest('[role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"], [data-quick-insert-picker]')
  ) {
    return true;
  }
  if (typeof document !== 'undefined') {
    return Boolean(
      document.querySelector(
        '[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], [role="listbox"], [role="menu"], [data-quick-insert-picker]'
      )
    );
  }
  return false;
}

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
    saveDisabled = false,
    selectedBlockId = null,
  } = {}
) {
  if (!enabled || !event || event.defaultPrevented) return null;

  // Never intercept IME composition (including keyCode 229)
  if (event.isComposing || event.keyCode === 229) return null;

  // Never execute background builder shortcuts while a modal, dialog, or listbox is active
  if (isModalContextActive(event.target)) return null;

  const key = typeof event.key === 'string' ? event.key : '';
  const lowerKey = key.toLowerCase();
  const hasMod = Boolean(event.metaKey || event.ctrlKey);
  const editable = isEditableTarget(event.target);
  const isRepeat = Boolean(event.repeat);

  // Cmd/Ctrl + S: Save (allowed while focused in an input/textarea, but not on repeat or while save-locked)
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 's') {
    if (isRepeat || saveDisabled) return null;
    return { action: 'save', preventDefault: true };
  }

  // All remaining shortcuts are suppressed while typing in form fields
  if (editable) return null;

  // Cmd/Ctrl + D: Duplicate selected block
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'd') {
    if (isRepeat || !selectedBlockId || blockMutationsDisabled) return null;
    return { action: 'duplicate', preventDefault: true };
  }

  // Alt + ArrowUp / ArrowDown: Reorder selected block earlier / later
  if (event.altKey && !hasMod && !event.shiftKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
    if (isRepeat || !selectedBlockId || blockMutationsDisabled) return null;
    return {
      action: key === 'ArrowUp' ? 'move_earlier' : 'move_later',
      preventDefault: true,
    };
  }

  // Plain ArrowUp / ArrowDown: Select adjacent block (repeatable, but never inside sliders/listboxes/tabs)
  if (!hasMod && !event.altKey && !event.shiftKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
    if (isInsideInteractiveControl(event.target)) return null;
    return {
      action: key === 'ArrowUp' ? 'select_prev' : 'select_next',
      preventDefault: true,
    };
  }

  // Delete / Backspace: Request removal of selected block
  if (!hasMod && !event.altKey && !event.shiftKey && (key === 'Delete' || key === 'Backspace')) {
    if (isRepeat || !selectedBlockId || blockMutationsDisabled) return null;
    return { action: 'remove', preventDefault: true };
  }

  // Cmd/Ctrl + Z: Undo block/editor change
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'z') {
    if (isRepeat || blockMutationsDisabled) return null;
    return { action: 'undo', preventDefault: true };
  }

  // Cmd/Ctrl + Shift + Z or Ctrl + Y: Redo block/editor change
  if (
    (hasMod && !event.altKey && event.shiftKey && lowerKey === 'z') ||
    (event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && lowerKey === 'y')
  ) {
    if (isRepeat || blockMutationsDisabled) return null;
    return { action: 'redo', preventDefault: true };
  }

  // Cmd/Ctrl + P: Toggle project preview
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'p') {
    if (isRepeat) return null;
    return { action: 'toggle_preview', preventDefault: true };
  }

  // Cmd/Ctrl + B: Toggle left Block Library panel
  if (hasMod && !event.altKey && !event.shiftKey && lowerKey === 'b') {
    if (isRepeat) return null;
    return { action: 'toggle_library', preventDefault: true };
  }

  // Cmd/Ctrl + \: Toggle right Inspector panel
  if (hasMod && !event.altKey && !event.shiftKey && key === '\\') {
    if (isRepeat) return null;
    return { action: 'toggle_inspector', preventDefault: true };
  }

  // Alt + 1..4: Switch Inspector tabs
  if (event.altKey && !hasMod && !event.shiftKey && ['1', '2', '3', '4'].includes(key)) {
    if (isRepeat) return null;
    return { action: 'switch_tab', tabIndex: Number(key) - 1, preventDefault: true };
  }

  // ? or Cmd/Ctrl + /: Toggle shortcuts modal
  if (
    (key === '?' && !hasMod && !event.altKey) ||
    (hasMod && !event.altKey && !event.shiftKey && key === '/')
  ) {
    if (isRepeat) return null;
    return { action: 'toggle_shortcuts', preventDefault: true };
  }

  // Escape: Deselect current block
  if (!hasMod && !event.altKey && !event.shiftKey && key === 'Escape') {
    if (isRepeat || !selectedBlockId) return null;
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
  saveDisabled = false,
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
    saveDisabled,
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
      saveDisabled,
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
        saveDisabled: current.saveDisabled,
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
