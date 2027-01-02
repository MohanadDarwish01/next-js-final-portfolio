'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LayoutGrid, Search, X } from 'lucide-react';
import { Input } from '../../ui';
import {
  computeVisualViewportPickerPosition,
  filterSupportedBlocksForQuickInsert,
  shouldDismissQuickInsertOnScroll,
} from './shared/quickInsertUtils';

export default function QuickInsertPicker({
  id,
  isOpen,
  anchor,
  triggerRef,
  isRtl = false,
  lang = 'en',
  isMobile = false,
  labels,
  blockIcons = {},
  onSelectType,
  onClose,
}) {
  const pickerRef = useRef(null);
  const searchInputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState({ left: -9999, top: -9999, maxHeight: 420 });

  const groups = useMemo(() => filterSupportedBlocksForQuickInsert(query), [query]);

  const closePicker = useCallback(
    (restoreFocus = false) => {
      setQuery('');
      onClose?.({ restoreFocus });
      if (restoreFocus && triggerRef?.current && document.contains(triggerRef.current)) {
        triggerRef.current.focus({ preventScroll: true });
      }
    },
    [onClose, triggerRef],
  );

  const measureAndPosition = useCallback(() => {
    if (!pickerRef.current) return;
    const rect = pickerRef.current.getBoundingClientRect();
    const vv = window.visualViewport;
    const liveAnchor =
      triggerRef?.current && document.contains(triggerRef.current)
        ? { type: 'rect', rect: triggerRef.current.getBoundingClientRect() }
        : anchor;
    const next = computeVisualViewportPickerPosition({
      anchor: liveAnchor,
      menuSize: { width: rect.width, height: rect.height },
      visualViewport: {
        width: vv?.width || window.innerWidth,
        height: vv?.height || window.innerHeight,
        offsetLeft: vv?.offsetLeft || 0,
        offsetTop: vv?.offsetTop || 0,
      },
      isRtl,
      gap: 6,
    });
    setCoords((prev) =>
      prev.left === next.left && prev.top === next.top && prev.maxHeight === next.maxHeight
        ? prev
        : next,
    );
  }, [anchor, isRtl, triggerRef]);

  // Measure & clamp within available visualViewport
  useLayoutEffect(() => {
    if (!isOpen) return;
    measureAndPosition();
  }, [isOpen, measureAndPosition, query, isMobile]);

  // Focus search input on desktop when opened without scrolling Canvas
  // On mobile, let the user tap the input intentionally to open the virtual keyboard.
  useEffect(() => {
    if (!isOpen || isMobile) return;
    searchInputRef.current?.focus({ preventScroll: true });
  }, [isOpen, isMobile]);

  // Outside pointerdown (capture), external scroll, visualViewport resize, Escape
  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (e) => {
      if (pickerRef.current?.contains(e.target)) return;
      if (triggerRef?.current?.contains(e.target)) return;
      closePicker(false);
    };
    const onScroll = (e) => {
      if (
        !shouldDismissQuickInsertOnScroll({
          target: e.target,
          pickerEl: pickerRef.current,
          activeEl: document.activeElement,
          searchInputEl: searchInputRef.current,
        })
      ) {
        return;
      }
      closePicker(false);
    };
    const onViewportChange = () => {
      measureAndPosition();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePicker(true);
      }
    };

    const vv = window.visualViewport;
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onViewportChange);
    vv?.addEventListener('resize', onViewportChange);
    vv?.addEventListener('scroll', onViewportChange);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onViewportChange);
      vv?.removeEventListener('resize', onViewportChange);
      vv?.removeEventListener('scroll', onViewportChange);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [isOpen, closePicker, measureAndPosition, triggerRef]);

  const handleListKeyDown = (e) => {
    if (!pickerRef.current) return;
    const buttons = Array.from(pickerRef.current.querySelectorAll('[data-quick-insert-item]'));
    if (!buttons.length) return;
    const idx = buttons.indexOf(e.target);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      buttons[(idx + 1 + buttons.length) % buttons.length]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus({ preventScroll: true });
    } else if (e.key === 'Home') {
      e.preventDefault();
      buttons[0]?.focus({ preventScroll: true });
    } else if (e.key === 'End') {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus({ preventScroll: true });
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-dashboard-theme="studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="font-studio pointer-events-none fixed inset-0 z-[1020] !bg-[transparent]"
    >
      <div
        id={id}
        ref={pickerRef}
        data-quick-insert-picker=""
        role="dialog"
        aria-modal="false"
        aria-label={labels.title}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          left: coords.left,
          top: coords.top,
          maxHeight: Math.min(coords.maxHeight, isMobile ? 420 : 440),
        }}
        className="pointer-events-auto fixed flex w-[360px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] shadow-2xl backdrop-blur-md"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--studio-border)] px-3 py-2">
          <h3 className="text-xs font-bold text-[var(--studio-text)]">{labels.title}</h3>
          <button
            type="button"
            onClick={() => closePicker(true)}
            aria-label={labels.close}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Search */}
        <div className="shrink-0 border-b border-[var(--studio-border)] p-2.5">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
            />
            <Input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  pickerRef.current
                    ?.querySelector('[data-quick-insert-item]')
                    ?.focus({ preventScroll: true });
                }
              }}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchAria}
              className="h-8 pe-8 ps-8 text-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={labels.clearSearch}
                className="studio-focus-ring absolute end-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Categorized List */}
        <div
          onKeyDown={handleListKeyDown}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-2.5"
        >
          {groups.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4 text-center">
              <p className="text-xs text-[var(--studio-muted)]">{labels.noMatches}</p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="studio-focus-ring mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--studio-border-control)] px-2.5 py-1 text-[11px] font-medium text-[var(--studio-accent)] hover:border-[var(--studio-border-strong)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>{labels.clearSearch}</span>
              </button>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.id} className="space-y-1.5">
                <p className="px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                  {group.label[lang] || group.label.en}
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {group.items.map((def) => {
                    const Icon = blockIcons[def.type] || LayoutGrid;
                    return (
                      <button
                        key={def.type}
                        type="button"
                        data-quick-insert-item=""
                        onClick={() => {
                          closePicker(false);
                          onSelectType?.(def.type);
                        }}
                        className="studio-focus-ring flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] px-2 py-1.5 text-start transition-colors hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-accent-soft)] motion-reduce:transition-none"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-accent)]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 truncate text-xs font-medium text-[var(--studio-text)]">
                          {def.label[lang] || def.label.en}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
