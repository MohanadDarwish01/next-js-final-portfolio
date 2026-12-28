'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export function Dropdown({
  id,
  value,
  onChange,
  options = [],
  placeholder = '',
  leftIcon: LeftIcon = null,
  disabled = false,
  ariaLabel,
  emptyLabel = '',
  className = '',
}) {
  const generatedId = useId();
  const triggerId = id || generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  const normalized = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const selectedIndex = normalized.findIndex((opt) => opt.value === value);
  const selected = selectedIndex >= 0 ? normalized[selectedIndex] : null;
  const activeIndex =
    highlightedIndex >= 0 && highlightedIndex < normalized.length
      ? highlightedIndex
      : -1;

  useEffect(() => {
    if (!open) return;

    const handlePointerDownOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [open]);

  const scrollOptionIntoView = (idx) => {
    window.requestAnimationFrame(() => {
      optionRefs.current[idx]?.scrollIntoView({ block: 'nearest' });
    });
  };

  const openMenu = (initialIdx) => {
    if (disabled) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 260 && spaceAbove > spaceBelow);
    }
    setOpen(true);
    setHighlightedIndex(initialIdx);
    if (initialIdx >= 0) {
      scrollOptionIntoView(initialIdx);
    }
  };

  const handleToggle = () => {
    if (disabled) return;
    if (open) {
      setOpen(false);
      return;
    }
    openMenu(selectedIndex >= 0 ? selectedIndex : normalized.length > 0 ? 0 : -1);
  };

  const handleSelect = (optValue) => {
    onChange?.(optValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const startIdx =
          selectedIndex >= 0
            ? selectedIndex
            : e.key === 'ArrowUp'
              ? normalized.length - 1
              : 0;
        openMenu(normalized.length > 0 ? startIdx : -1);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (normalized.length === 0) return;
      const nextIdx = activeIndex < 0 ? 0 : (activeIndex + 1) % normalized.length;
      setHighlightedIndex(nextIdx);
      scrollOptionIntoView(nextIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (normalized.length === 0) return;
      const prevIdx =
        activeIndex < 0
          ? normalized.length - 1
          : (activeIndex - 1 + normalized.length) % normalized.length;
      setHighlightedIndex(prevIdx);
      scrollOptionIntoView(prevIdx);
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (normalized.length === 0) return;
      setHighlightedIndex(0);
      scrollOptionIntoView(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (normalized.length === 0) return;
      const lastIdx = normalized.length - 1;
      setHighlightedIndex(lastIdx);
      scrollOptionIntoView(lastIdx);
    } else if ((e.key === 'Enter' || e.key === ' ') && activeIndex >= 0) {
      const opt = normalized[activeIndex];
      if (opt) {
        e.preventDefault();
        handleSelect(opt.value);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`relative ${open ? 'z-40' : 'z-10'} ${className}`}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={
          open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
        }
        onClick={handleToggle}
        className={`studio-focus-ring flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[var(--studio-surface-input)] px-3.5 text-start text-xs font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
          LeftIcon ? 'ps-10' : ''
        } ${
          open
            ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)]/30 text-[var(--studio-text)] ring-2 ring-[var(--studio-focus-accent-ring)]'
            : 'border-[var(--studio-border-control)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]'
        }`}
      >
        {LeftIcon && (
          <LeftIcon
            aria-hidden="true"
            className={`pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${
              open ? 'text-[var(--studio-accent)]' : 'text-[var(--studio-muted)]'
            }`}
          />
        )}

        <span
          className={`truncate ${
            selected ? 'text-[var(--studio-text)]' : 'text-[var(--studio-muted)]'
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[var(--studio-muted)] transition-transform duration-200 motion-reduce:transition-none ${
            open ? 'rotate-180 text-[var(--studio-accent)]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel || placeholder}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: openUpward ? 6 : -6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: openUpward ? 6 : -6, scale: 0.98 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
            }
            className={`absolute start-0 z-50 w-full min-w-[180px] overflow-hidden rounded-xl border border-[var(--studio-border-hover)] bg-[var(--studio-surface-elevated)]/95 p-1.5 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl ${
              openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            <ul className="max-h-60 space-y-0.5 overflow-y-auto">
              {normalized.length === 0 ? (
                emptyLabel ? (
                  <li className="px-3 py-2.5 text-center text-xs text-[var(--studio-muted)]">
                    {emptyLabel}
                  </li>
                ) : null
              ) : (
                normalized.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === activeIndex;

                  return (
                    <li key={String(opt.value)}>
                      <button
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        id={`${listboxId}-option-${idx}`}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelect(opt.value)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-xs transition-colors ${
                          isSelected
                            ? 'bg-[var(--studio-accent-soft)] font-semibold text-[var(--studio-accent)]'
                            : isHighlighted
                              ? 'bg-[var(--studio-ghost-hover)] text-[var(--studio-text)]'
                              : 'text-[var(--studio-text-secondary)] hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)]'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <Check
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-[var(--studio-accent)]"
                          />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Dropdown;
