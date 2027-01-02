'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Keyboard, X } from 'lucide-react';
import { useDashboardLocale } from '../../i18n';
import { isEditableTarget } from './useBuilderShortcuts';

function detectIsMac() {
  if (typeof navigator === 'undefined') return false;
  const platform =
    navigator.userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent ||
    '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export default function ShortcutsModal({ open = false, onClose }) {
  const { isRtl } = useDashboardLocale();
  const [isMac] = useState(detectIsMac);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.isComposing || e.keyCode === 229) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (!e.repeat && !isEditableTarget(e.target)) {
        const hasMod = Boolean(e.metaKey || e.ctrlKey);
        if (
          (e.key === '?' && !hasMod && !e.altKey) ||
          (hasMod && !e.altKey && !e.shiftKey && e.key === '/')
        ) {
          e.preventDefault();
          e.stopPropagation();
          onCloseRef.current?.();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const modKey = isMac ? '⌘' : 'Ctrl';
  const altKey = isMac ? '⌥' : 'Alt';

  const sections = [
    {
      title: isRtl ? 'التحرير والسجل' : 'Editing & History',
      items: [
        {
          label: isRtl ? 'تراجع عن آخر تعديل' : 'Undo last action',
          keys: [modKey, 'Z'],
        },
        {
          label: isRtl ? 'إعادة التعديل' : 'Redo',
          keys: isMac ? [modKey, 'Shift', 'Z'] : [modKey, 'Y'],
        },
        {
          label: isRtl ? 'حفظ / نشر التغييرات' : 'Save / Publish changes',
          keys: [modKey, 'S'],
        },
      ],
    },
    {
      title: isRtl ? 'الكتلة المحددة' : 'Active Block',
      items: [
        {
          label: isRtl ? 'تكرار الكتلة المحددة' : 'Duplicate selected block',
          keys: [modKey, 'D'],
        },
        {
          label: isRtl ? 'حذف الكتلة المحددة' : 'Delete selected block',
          keys: ['Delete'],
        },
        {
          label: isRtl ? 'تحريك الكتلة للأعلى / للأسفل' : 'Move block up / down',
          keys: [altKey, '↑ / ↓'],
        },
        {
          label: isRtl ? 'تحديد الكتلة السابقة / التالية' : 'Select previous / next block',
          keys: ['↑ / ↓'],
        },
      ],
    },
    {
      title: isRtl ? 'اللوحات والمعاينة' : 'Panels & Preview',
      items: [
        {
          label: isRtl ? 'تبديل معاينة المشروع' : 'Toggle project preview',
          keys: [modKey, 'P'],
        },
        {
          label: isRtl ? 'تبديل مكتبة الكتل' : 'Toggle block library',
          keys: [modKey, 'B'],
        },
        {
          label: isRtl ? 'تبديل لوحة الخصائص' : 'Toggle inspector panel',
          keys: [modKey, '\\'],
        },
        {
          label: isRtl ? 'التبديل بين تبويبات الخصائص' : 'Switch inspector tabs',
          keys: [altKey, '1–4'],
        },
      ],
    },
    {
      title: isRtl ? 'التنقل والواجهة' : 'Navigation & UI',
      items: [
        {
          label: isRtl ? 'إغلاق النافذة أو إلغاء التحديد' : 'Close modal or deselect block',
          keys: ['Esc'],
        },
        {
          label: isRtl ? 'فتح / إغلاق الاختصارات' : 'Toggle shortcuts modal',
          keys: ['?'],
        },
      ],
    },
  ];

  return createPortal(
    <div
      data-dashboard-theme="studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      onClick={() => onCloseRef.current?.()}
      className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[#242B24] bg-[#0D110D] p-5 text-[#E5E9E5] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#1F261F] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#A8FF35]/40 bg-[#A8FF35]/15 text-[#A8FF35]">
              <Keyboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="shortcuts-modal-title"
                className="text-sm font-bold text-white"
              >
                {isRtl ? 'اختصارات لوحة المفاتيح' : 'Keyboard Shortcuts'}
              </h2>
              <p className="text-[11px] text-[#9CA39C]">
                {isRtl
                  ? 'اختصارات سريعة لإدارة الكتل دون مقاطعة الكتابة'
                  : 'Quick canvas controls — disabled while typing in fields'}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => onCloseRef.current?.()}
            aria-label={isRtl ? 'إغلاق' : 'Close'}
            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#3A463A] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {sections.map((section) => (
            <div key={section.title} className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA39C] rtl:tracking-normal">
                {section.title}
              </p>
              <div className="divide-y divide-[#1F261F] rounded-xl border border-[#242B24] bg-[#121612]">
                {section.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <span className="text-xs text-[#E5E9E5]">{item.label}</span>
                    <div dir="ltr" className="flex shrink-0 items-center gap-1">
                      {item.keys.map((k, i) => (
                        <span key={`${k}-${i}`} className="inline-flex items-center gap-1">
                          {i > 0 && (
                            <span className="text-[10px] text-[#6B736B]">+</span>
                          )}
                          <kbd className="rounded-md border border-[#2A332A] bg-[#141A14] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#A8FF35]">
                            {k}
                          </kbd>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
