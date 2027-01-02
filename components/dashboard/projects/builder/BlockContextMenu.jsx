'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    ChevronRight,
    Copy,
    Plus,
    SlidersHorizontal,
    Trash2,
} from 'lucide-react';
import { SUPPORTED_BLOCK_REGISTRY, getBlockDefinition } from './blockRegistry';
import {
    computeContextMenuPosition,
    computeSubmenuPosition,
    getBlockContextMenuAvailability,
    isInsideContextMenuRegion,
    isInternalMenuScroll,
    resolveBlockTargetIndex,
} from './shared/blockContextMenuUtils';

function ContextMenuItem({
    buttonRef = null,
    icon: Icon,
    label,
    shortcut,
    state,
    destructive = false,
    hasSubmenu = false,
    expanded = false,
    isMobile = false,
    labels,
    onClick,
    onPointerEnter,
    onKeyDown,
}) {
    return (
        <button
            ref={buttonRef}
            type="button"
            role="menuitem"
            tabIndex={-1}
            aria-disabled={state.disabled || undefined}
            aria-haspopup={hasSubmenu ? 'menu' : undefined}
            aria-expanded={hasSubmenu ? Boolean(expanded) : undefined}
            title={state.disabled && state.reasonKey ? labels[state.reasonKey] : undefined}
            onClick={(e) => {
                if (state.disabled) {
                    e.preventDefault();
                    return;
                }
                onClick?.(e);
            }}
            onPointerEnter={onPointerEnter}
            onKeyDown={onKeyDown}
            className={`studio-focus-ring flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-start text-[13px] transition-colors motion-reduce:transition-none ${isMobile ? 'min-h-[40px]' : ''
                } ${state.disabled
                    ? 'cursor-not-allowed opacity-45'
                    : destructive
                        ? 'text-[var(--studio-danger)] hover:bg-[var(--studio-danger-soft)]'
                        : 'text-[var(--studio-text)] hover:bg-[var(--studio-accent-soft)]'
                }`}
        >
            <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--studio-text-muted)]">
                {shortcut ? <kbd className="font-mono">{shortcut}</kbd> : null}
                {hasSubmenu ? (
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                ) : null}
            </span>
        </button>
    );
}

export function BlockContextMenu({
    id: explicitMenuId,
    isOpen,
    blockId,
    blocks,
    anchor,
    triggerRef,
    focusRestoreRef = null,
    isRtl = false,
    isMobile = false,
    labels,
    blockIcons = {},
    blockMutationsDisabled = false,
    isSaving = false,
    isMediaBusy = false,
    hasUnsupportedBlocks = false,
    partialSavePending = false,
    onClose,
    onEditSettings,
    onDuplicateBlock,
    onMoveBlock,
    onInsertBlock,
    onRequestDelete,
}) {
    const generatedMenuId = useId();
    const menuId = explicitMenuId || generatedMenuId;
    const submenuId = useId();
    const menuRef = useRef(null);
    const submenuRef = useRef(null);
    const insertAboveBtnRef = useRef(null);
    const insertBelowBtnRef = useRef(null);
    const submenuOpenOriginRef = useRef(null); // 'keyboard' | 'pointer' | null
    const lastSubmenuModeRef = useRef(null);
    const submenuCloseTimerRef = useRef(null);

    const [coords, setCoords] = useState({ left: -9999, top: -9999, maxHeight: 480 });
    const [submenuCoords, setSubmenuCoords] = useState({ left: -9999, top: -9999, maxHeight: 380 });
    const [insertState, setInsertState] = useState({ blockId: null, mode: null });
    const insertMode = isOpen && insertState.blockId === blockId ? insertState.mode : null;
    const setInsertMode = useCallback(
        (mode) => {
            setInsertState({ blockId: mode ? blockId : null, mode });
        },
        [blockId],
    );

    const clearSubmenuCloseTimer = useCallback(() => {
        if (submenuCloseTimerRef.current !== null) {
            window.clearTimeout(submenuCloseTimerRef.current);
            submenuCloseTimerRef.current = null;
        }
    }, []);

    const scheduleSubmenuClose = useCallback(
        (delayMs = 150) => {
            clearSubmenuCloseTimer();
            submenuCloseTimerRef.current = window.setTimeout(() => {
                submenuCloseTimerRef.current = null;
                setInsertMode(null);
            }, delayMs);
        },
        [clearSubmenuCloseTimer, setInsertMode],
    );

    const targetIndex = useMemo(
        () => resolveBlockTargetIndex(blocks, blockId),
        [blocks, blockId],
    );
    const targetBlock = targetIndex >= 0 ? blocks[targetIndex] : null;
    const blockDef = targetBlock ? getBlockDefinition(targetBlock.type) : null;

    const availability = useMemo(
        () =>
            getBlockContextMenuAvailability({
                blocks,
                targetIndex,
                block: targetBlock,
                blockMutationsDisabled,
                isSaving,
                isMediaBusy,
                hasUnsupportedBlocks,
                partialSavePending,
            }),
        [
            blocks,
            targetIndex,
            targetBlock,
            blockMutationsDisabled,
            isSaving,
            isMediaBusy,
            hasUnsupportedBlocks,
            partialSavePending,
        ],
    );

    // Close safely if target block disappeared
    useEffect(() => {
        if (isOpen && targetIndex === -1) {
            onClose?.({ restoreFocus: false });
        }
    }, [isOpen, targetIndex, onClose]);

    const closeMenu = useCallback(
        (restoreFocus = false) => {
            setInsertMode(null);
            onClose?.({ restoreFocus });
        },
        [setInsertMode, onClose],
    );

    // Clear any pending submenu close timer when menu closes or switches blocks
    useEffect(() => {
        return () => clearSubmenuCloseTimer();
    }, [isOpen, blockId, clearSubmenuCloseTimer]);

    // Measure & clamp primary menu position
    useLayoutEffect(() => {
        if (!isOpen || !menuRef.current) return;
        const rect = menuRef.current.getBoundingClientRect();
        const next = computeContextMenuPosition({
            anchor,
            menuSize: { width: rect.width, height: rect.height },
            viewport: { width: window.innerWidth, height: window.innerHeight },
            isRtl,
        });
        setCoords((prev) =>
            prev.left === next.left && prev.top === next.top && prev.maxHeight === next.maxHeight
                ? prev
                : next,
        );
    }, [isOpen, anchor, isRtl, insertMode, isMobile]);

    // Measure & clamp desktop submenu
    useLayoutEffect(() => {
        if (!isOpen || isMobile || !insertMode || !submenuRef.current) return;
        const itemBtn =
            insertMode === 'above' ? insertAboveBtnRef.current : insertBelowBtnRef.current;
        if (!itemBtn) return;
        const parentItemRect = itemBtn.getBoundingClientRect();
        const subRect = submenuRef.current.getBoundingClientRect();
        const next = computeSubmenuPosition({
            parentItemRect,
            submenuSize: { width: subRect.width, height: subRect.height },
            viewport: { width: window.innerWidth, height: window.innerHeight },
            isRtl,
        });
        setSubmenuCoords((prev) =>
            prev.left === next.left && prev.top === next.top && prev.maxHeight === next.maxHeight
                ? prev
                : next,
        );
    }, [isOpen, isMobile, insertMode, isRtl, coords]);

    // Focus first enabled item ONLY when primary menu opens (preventScroll avoids triggering scroll-dismiss)
    useEffect(() => {
        if (!isOpen || !menuRef.current) return;
        const first = menuRef.current.querySelector('[role="menuitem"]:not([aria-disabled="true"])');
        first?.focus({ preventScroll: true });
    }, [isOpen]);

    // Move focus into submenu/drilldown ONLY on keyboard/explicit activation (never on hover)
    useEffect(() => {
        if (!isOpen) {
            lastSubmenuModeRef.current = null;
            submenuOpenOriginRef.current = null;
            return;
        }
        const prevMode = lastSubmenuModeRef.current;
        lastSubmenuModeRef.current = insertMode;

        if (insertMode && submenuOpenOriginRef.current === 'keyboard') {
            const container = isMobile ? menuRef.current : submenuRef.current;
            const first = container?.querySelector('[role="menuitem"]:not([aria-disabled="true"])');
            first?.focus({ preventScroll: true });
            submenuOpenOriginRef.current = null;
        } else if (!insertMode && prevMode && isMobile && submenuOpenOriginRef.current === 'keyboard') {
            const targetBtn = prevMode === 'above' ? insertAboveBtnRef.current : insertBelowBtnRef.current;
            targetBtn?.focus({ preventScroll: true });
            submenuOpenOriginRef.current = null;
        }
    }, [isOpen, insertMode, isMobile]);

    // Outside click (capture), external scroll dismissal, resize, keyboard dismissal
    useEffect(() => {
        if (!isOpen) return;

        const handlePointerDown = (event) => {
            if (
                isInsideContextMenuRegion(event.target, {
                    menuEl: menuRef.current,
                    submenuEl: submenuRef.current,
                    triggerEl: triggerRef?.current,
                })
            ) {
                return;
            }
            closeMenu(false);
        };
        const handleScroll = (event) => {
            if (isInternalMenuScroll(event.target, menuRef.current, submenuRef.current)) return;
            closeMenu(false);
        };
        const handleResize = () => closeMenu(false);
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                if (insertMode) {
                    const prevMode = insertMode;
                    submenuOpenOriginRef.current = 'keyboard';
                    setInsertMode(null);
                    if (!isMobile) {
                        const parentBtn =
                            prevMode === 'above' ? insertAboveBtnRef.current : insertBelowBtnRef.current;
                        parentBtn?.focus({ preventScroll: true });
                    }
                    return;
                }
                closeMenu(true);
                const restoreTarget = focusRestoreRef?.current || triggerRef?.current;
                if (restoreTarget && document.contains(restoreTarget)) {
                    restoreTarget.focus({ preventScroll: true });
                }
            } else if (event.key === 'Tab') {
                closeMenu(false);
            }
        };

        document.addEventListener('pointerdown', handlePointerDown, true);
        document.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('resize', handleResize);
        window.addEventListener('scroll', handleScroll, true);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown, true);
            document.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [isOpen, insertMode, isMobile, closeMenu, setInsertMode, triggerRef, focusRestoreRef]);

    const moveFocus = (container, current, delta) => {
        if (!container) return;
        const items = Array.from(
            container.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])'),
        );
        if (!items.length) return;
        const idx = items.indexOf(current);
        const nextIdx =
            delta === 'home'
                ? 0
                : delta === 'end'
                    ? items.length - 1
                    : (idx + delta + items.length) % items.length;
        items[nextIdx]?.focus({ preventScroll: true });
    };

    const handleMenuKeyDown = (event, containerRef, isSub = false) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveFocus(containerRef.current, event.target, 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveFocus(containerRef.current, event.target, -1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            moveFocus(containerRef.current, event.target, 'home');
        } else if (event.key === 'End') {
            event.preventDefault();
            moveFocus(containerRef.current, event.target, 'end');
        } else if (
            isSub &&
            ((isRtl && event.key === 'ArrowRight') || (!isRtl && event.key === 'ArrowLeft'))
        ) {
            event.preventDefault();
            const parentBtn =
                insertMode === 'above' ? insertAboveBtnRef.current : insertBelowBtnRef.current;
            setInsertMode(null);
            parentBtn?.focus({ preventScroll: true });
        }
    };

    const runAction = useCallback(
        (disabled, fn, { restoreFocus = false } = {}) => {
            if (disabled) return;
            closeMenu(restoreFocus);
            fn?.();
        },
        [closeMenu],
    );

    if (!isOpen || !targetBlock || typeof document === 'undefined') return null;

    const blockTitle = blockDef
        ? isRtl
            ? blockDef.label?.ar || targetBlock.type
            : blockDef.label?.en || targetBlock.type
        : targetBlock.type;
    const positionLabel = String(targetIndex + 1).padStart(2, '0');

    const insertDisabled =
        insertMode === 'above'
            ? availability.insertAbove.disabled
            : insertMode === 'below'
                ? availability.insertBelow.disabled
                : true;

    const blockTypeItems = Object.values(SUPPORTED_BLOCK_REGISTRY).map((entry) => {
        const Icon = blockIcons[entry.type] || Plus;
        const name = isRtl ? entry.label?.ar || entry.type : entry.label?.en || entry.type;
        return (
            <button
                key={entry.type}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={insertDisabled || undefined}
                onClick={(e) => {
                    if (insertDisabled) {
                        e.preventDefault();
                        return;
                    }
                    runAction(insertDisabled, () => onInsertBlock?.(blockId, insertMode, entry.type), {
                        restoreFocus: false,
                    });
                }}
                className={`studio-focus-ring flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[13px] transition-colors motion-reduce:transition-none ${insertDisabled
                    ? 'cursor-not-allowed opacity-45'
                    : 'text-[var(--studio-text)] hover:bg-[var(--studio-accent-soft)]'
                    }`}
            >
                <Icon className="h-4 w-4 shrink-0 text-[var(--studio-text-muted)]" aria-hidden="true" />
                <span className="truncate">{name}</span>
            </button>
        );
    });

    return createPortal(
        <div
            data-dashboard-theme="studio"
            dir={isRtl ? 'rtl' : 'ltr'}
            className="font-studio pointer-events-none fixed inset-0 z-[1020] !bg-[transparent]"
        >
            <div
                id={menuId}
                ref={menuRef}
                role="menu"
                aria-label={labels.blockActions}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => handleMenuKeyDown(e, menuRef, false)}
                onPointerEnter={(e) => {
                    if (!isMobile && e.pointerType !== 'touch') clearSubmenuCloseTimer();
                }}
                onPointerLeave={(e) => {
                    if (!isMobile && e.pointerType !== 'touch') scheduleSubmenuClose();
                }}
                style={{ left: coords.left, top: coords.top, maxHeight: coords.maxHeight }}
                className="pointer-events-auto fixed z-[1020] w-[240px] max-w-[calc(100vw-16px)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] p-1.5 shadow-2xl backdrop-blur-md"
            >
                {isMobile && insertMode ? (
                    <>
                        <button
                            type="button"
                            role="menuitem"
                            tabIndex={-1}
                            onClick={() => {
                                submenuOpenOriginRef.current = 'keyboard';
                                setInsertMode(null);
                            }}
                            className="studio-focus-ring mb-1 flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[13px] font-medium text-[var(--studio-accent)] hover:bg-[var(--studio-accent-soft)]"
                        >
                            <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                            <span>{labels.back}</span>
                        </button>
                        <div className="my-1 h-px bg-[var(--studio-border)]" />
                        <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--studio-text-muted)]">
                            {labels.chooseBlockType}
                        </div>
                        {blockTypeItems}
                    </>
                ) : (
                    <>
                        {/* Block Info */}
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] text-[var(--studio-text-muted)]">
                            <span className="truncate font-medium text-[var(--studio-text-secondary)]">
                                {blockTitle}
                            </span>
                            <span className="shrink-0 font-mono text-[var(--studio-accent)]">
                                {positionLabel}
                            </span>
                        </div>
                        <div className="my-1 h-px bg-[var(--studio-border)]" />

                        {/* Editing */}
                        <ContextMenuItem
                            icon={SlidersHorizontal}
                            label={labels.editSettings}
                            state={availability.editSettings}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (!isMobile && e.pointerType !== 'touch' && insertMode) {
                                    scheduleSubmenuClose(120);
                                }
                            }}
                            onClick={() => runAction(availability.editSettings.disabled, () => onEditSettings?.(blockId))}
                        />
                        <ContextMenuItem
                            icon={Copy}
                            label={labels.duplicate}
                            state={availability.duplicate}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (!isMobile && e.pointerType !== 'touch' && insertMode) {
                                    scheduleSubmenuClose(120);
                                }
                            }}
                            onClick={() => runAction(availability.duplicate.disabled, () => onDuplicateBlock?.(blockId))}
                        />
                        <div className="my-1 h-px bg-[var(--studio-border)]" />

                        {/* Arrangement */}
                        <ContextMenuItem
                            icon={ArrowUp}
                            label={labels.moveUp}
                            state={availability.moveUp}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (!isMobile && e.pointerType !== 'touch' && insertMode) {
                                    scheduleSubmenuClose(120);
                                }
                            }}
                            onClick={() => runAction(availability.moveUp.disabled, () => onMoveBlock?.(blockId, -1))}
                        />
                        <ContextMenuItem
                            icon={ArrowDown}
                            label={labels.moveDown}
                            state={availability.moveDown}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (!isMobile && e.pointerType !== 'touch' && insertMode) {
                                    scheduleSubmenuClose(120);
                                }
                            }}
                            onClick={() => runAction(availability.moveDown.disabled, () => onMoveBlock?.(blockId, 1))}
                        />
                        <div className="my-1 h-px bg-[var(--studio-border)]" />

                        {/* Insertion */}
                        <ContextMenuItem
                            buttonRef={insertAboveBtnRef}
                            icon={Plus}
                            label={labels.insertAbove}
                            state={availability.insertAbove}
                            hasSubmenu
                            expanded={insertMode === 'above'}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (isMobile || e.pointerType === 'touch' || availability.insertAbove.disabled) {
                                    return;
                                }
                                clearSubmenuCloseTimer();
                                submenuOpenOriginRef.current = 'pointer';
                                setInsertMode('above');
                            }}
                            onClick={() => {
                                clearSubmenuCloseTimer();
                                submenuOpenOriginRef.current = 'keyboard';
                                setInsertMode('above');
                            }}
                            onKeyDown={(e) => {
                                if ((isRtl && e.key === 'ArrowLeft') || (!isRtl && e.key === 'ArrowRight')) {
                                    e.preventDefault();
                                    clearSubmenuCloseTimer();
                                    submenuOpenOriginRef.current = 'keyboard';
                                    setInsertMode('above');
                                }
                            }}
                        />
                        <ContextMenuItem
                            buttonRef={insertBelowBtnRef}
                            icon={Plus}
                            label={labels.insertBelow}
                            state={availability.insertBelow}
                            hasSubmenu
                            expanded={insertMode === 'below'}
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (isMobile || e.pointerType === 'touch' || availability.insertBelow.disabled) {
                                    return;
                                }
                                clearSubmenuCloseTimer();
                                submenuOpenOriginRef.current = 'pointer';
                                setInsertMode('below');
                            }}
                            onClick={() => {
                                clearSubmenuCloseTimer();
                                submenuOpenOriginRef.current = 'keyboard';
                                setInsertMode('below');
                            }}
                            onKeyDown={(e) => {
                                if ((isRtl && e.key === 'ArrowLeft') || (!isRtl && e.key === 'ArrowRight')) {
                                    e.preventDefault();
                                    clearSubmenuCloseTimer();
                                    submenuOpenOriginRef.current = 'keyboard';
                                    setInsertMode('below');
                                }
                            }}
                        />
                        <div className="my-1 h-px bg-[var(--studio-border)]" />

                        {/* Destructive */}
                        <ContextMenuItem
                            icon={Trash2}
                            label={labels.deleteBlock}
                            state={availability.delete}
                            destructive
                            isMobile={isMobile}
                            labels={labels}
                            onPointerEnter={(e) => {
                                if (!isMobile && e.pointerType !== 'touch' && insertMode) {
                                    scheduleSubmenuClose(120);
                                }
                            }}
                            onClick={() =>
                                runAction(availability.delete.disabled, () => onRequestDelete?.(blockId))
                            }
                        />
                    </>
                )}
            </div>

            {/* Desktop Submenu */}
            {!isMobile && insertMode ? (
                <div
                    id={submenuId}
                    ref={submenuRef}
                    role="menu"
                    aria-label={labels.chooseBlockType}
                    onContextMenu={(e) => e.preventDefault()}
                    onKeyDown={(e) => handleMenuKeyDown(e, submenuRef, true)}
                    onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') clearSubmenuCloseTimer();
                    }}
                    onPointerLeave={(e) => {
                        if (e.pointerType !== 'touch') scheduleSubmenuClose();
                    }}
                    style={{
                        left: submenuCoords.left,
                        top: submenuCoords.top,
                        maxHeight: submenuCoords.maxHeight,
                    }}
                    className="pointer-events-auto fixed z-[1020] w-[236px] overflow-y-auto overscroll-contain rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] p-1.5 shadow-2xl backdrop-blur-md"
                >
                    <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--studio-text-muted)]">
                        {labels.chooseBlockType}
                    </div>
                    {blockTypeItems}
                </div>
            ) : null}
        </div>,
        document.body,
    );
}
