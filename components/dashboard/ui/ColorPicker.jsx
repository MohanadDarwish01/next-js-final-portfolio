'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Copy, Pipette, Plus } from 'lucide-react';
import Dropdown from '@/components/dashboard/ui/Dropdown';
import {
  clamp,
  contrastRatioOnDark,
  formatColorValue,
  hsvToRgb,
  hsvaToPersistedColor,
  parseColorInput,
  parseExternalColorToHsva,
  rgbToHex,
} from '@/components/dashboard/ui/colorUtils';

const DEFAULT_SWATCHES = [
  '#A8FF35',
  '#0D110D',
  '#242B24',
  '#5A8E5E',
  '#2B313B',
  '#FFFFFF',
  '#9CA3B2',
  '#1F3D2F',
];

const CHECKERBOARD = {
  backgroundImage:
    'repeating-conic-gradient(#2A312A 0% 25%, #151915 0% 50%)',
  backgroundSize: '10px 10px',
};

function getLocalizedColorError(format, isRtl) {
  if (format === 'RGB') {
    return isRtl
      ? 'صيغة RGB غير صالحة (مثال: 168, 255, 53).'
      : 'Invalid RGB value (e.g. 168, 255, 53).';
  }
  if (format === 'HSL') {
    return isRtl
      ? 'صيغة HSL غير صالحة (مثال: 86, 100%, 60%).'
      : 'Invalid HSL value (e.g. 86, 100%, 60%).';
  }
  return isRtl
    ? 'صيغة HEX غير صالحة (مثال: #A8FF35).'
    : 'Invalid HEX color (e.g. #A8FF35).';
}

export function ColorPicker({
  value = '',
  onChange,
  label,
  swatches: initialSwatches = DEFAULT_SWATCHES,
  allowTransparent = true,
  disabled = false,
  isRtl = false,
  className = '',
}) {
  const errorId = useId();
  const canvasRef = useRef(null);
  const nativeRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  const [prevValue, setPrevValue] = useState(value);
  const [hsva, setHsva] = useState(() => parseExternalColorToHsva(value));
  const hsvaRef = useRef(hsva);
  const valueRef = useRef(value);
  const [format, setFormat] = useState('HEX');
  const [draftText, setDraftText] = useState(null);
  const [inputError, setInputError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [swatches, setSwatches] = useState(initialSwatches);

  if (value !== prevValue) {
    setPrevValue(value);
    setHsva(parseExternalColorToHsva(value));
    setDraftText(null);
    setInputError(null);
  }

  useEffect(() => {
    hsvaRef.current = hsva;
  }, [hsva]);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      activePointerIdRef.current = null;
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const rgb = useMemo(() => hsvToRgb(hsva.h, hsva.s, hsva.v), [hsva]);
  const hexOpaque = useMemo(() => rgbToHex(rgb.r, rgb.g, rgb.b, 1), [rgb]);
  const ratio = useMemo(() => contrastRatioOnDark(rgb.r, rgb.g, rgb.b), [rgb]);
  const wcagBadge = ratio >= 7 ? 'AAA Pass' : ratio >= 4.5 ? 'AA Pass' : 'Low';

  const formattedValue = useMemo(
    () => formatColorValue(hsva, format),
    [hsva, format]
  );

  const inputValue =
    draftText !== null
      ? draftText
      : allowTransparent && hsva.a === 0
        ? isRtl
          ? 'شفاف'
          : 'Transparent'
        : formattedValue;

  const emitIfChanged = useCallback(
    (nextHsva) => {
      if (!isMountedRef.current) return;
      const persisted = hsvaToPersistedColor(nextHsva, { allowTransparent });
      const normalizedCurrent = valueRef.current || (allowTransparent ? 'transparent' : '');
      if (persisted !== normalizedCurrent) {
        valueRef.current = persisted;
        onChange?.(persisted);
      }
    },
    [allowTransparent, onChange]
  );

  const commitHsva = useCallback(
    (next) => {
      const normalized = allowTransparent ? next : { ...next, a: 1 };
      hsvaRef.current = normalized;
      setHsva(normalized);
      setDraftText(null);
      setInputError(null);
      emitIfChanged(normalized);
    },
    [allowTransparent, emitIfChanged]
  );

  const commitDraftText = useCallback(
    (rawDraft) => {
      if (rawDraft === null) return true;
      const parsed = parseColorInput(rawDraft, format, { allowTransparent });
      if (!parsed.valid) {
        setInputError(getLocalizedColorError(format, isRtl));
        return false;
      }
      commitHsva(parsed.hsva);
      return true;
    },
    [allowTransparent, commitHsva, format, isRtl]
  );

  const updateCanvasFromPointer = useCallback(
    (clientX, clientY) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const s = clamp((clientX - rect.left) / rect.width, 0, 1);
      const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
      const prev = hsvaRef.current;
      const next = {
        ...prev,
        s,
        v,
        a: allowTransparent && prev.a === 0 ? 1 : prev.a,
      };
      hsvaRef.current = next;
      setDraftText(null);
      setInputError(null);
      setHsva(next);
      emitIfChanged(next);
    },
    [allowTransparent, emitIfChanged]
  );

  const handleCanvasPointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateCanvasFromPointer(e.clientX, e.clientY);
  };

  const handleCanvasPointerMove = (e) => {
    if (disabled || activePointerIdRef.current !== e.pointerId) return;
    updateCanvasFromPointer(e.clientX, e.clientY);
  };

  const endCanvasPointer = (e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const handleEyedropper = async () => {
    if (disabled) return;
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const result = await new window.EyeDropper().open();
        if (result?.sRGBHex && isMountedRef.current) {
          const parsed = parseColorInput(result.sRGBHex, 'HEX', { allowTransparent });
          if (parsed.valid) commitHsva(parsed.hsva);
        }
        return;
      } catch {
        return;
      }
    }
    nativeRef.current?.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedValue);
      if (!isMountedRef.current) return;
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) setCopied(false);
      }, 1200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleAddSwatch = () => {
    if (!swatches.some((s) => s.toLowerCase() === hexOpaque.toLowerCase())) {
      setSwatches((prev) => [...prev.slice(0, 7), hexOpaque]);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`w-full rounded-2xl border border-[#242B24] bg-[#0D110D] p-4 text-[#E5E9E5] ${
        disabled ? 'pointer-events-none opacity-45' : ''
      } ${className}`}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          {label && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" />
              <span>{label}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          disabled={disabled}
          title={isRtl ? 'القطارة' : 'Eyedropper'}
          aria-label={isRtl ? 'القطارة' : 'Eyedropper'}
          onClick={handleEyedropper}
          className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35]"
        >
          <Pipette aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
        <input
          ref={nativeRef}
          type="color"
          tabIndex={-1}
          aria-hidden="true"
          value={hexOpaque}
          onChange={(e) => {
            const parsed = parseColorInput(e.target.value, 'HEX', { allowTransparent });
            if (parsed.valid) commitHsva(parsed.hsva);
          }}
          className="hidden"
        />
      </div>

      {/* 2D Saturation / Brightness Canvas */}
      <div
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={endCanvasPointer}
        onPointerCancel={endCanvasPointer}
        onLostPointerCapture={endCanvasPointer}
        className="relative h-44 w-full touch-none select-none cursor-crosshair overflow-hidden rounded-xl border border-[#242B24]"
        style={{
          backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
          backgroundImage:
            'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/60"
          style={{
            left: `${hsva.s * 100}%`,
            top: `${(1 - hsva.v) * 100}%`,
            backgroundColor: hexOpaque,
          }}
        />
      </div>

      {/* Accessible Keyboard Controls for Saturation & Brightness */}
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-[10px] text-[#9CA39C]">
          <span className="shrink-0">{isRtl ? 'التشبع' : 'Sat'}</span>
          <input
            type="range"
            min={0}
            max={100}
            disabled={disabled}
            value={Math.round(hsva.s * 100)}
            aria-label={isRtl ? 'تشبع اللون' : 'Color saturation'}
            onChange={(e) =>
              commitHsva({
                ...hsva,
                s: Number(e.target.value) / 100,
                a: allowTransparent && hsva.a === 0 ? 1 : hsva.a,
              })
            }
            className="studio-focus-ring h-1.5 w-full cursor-pointer accent-[#A8FF35]"
          />
        </label>
        <label className="flex items-center gap-2 text-[10px] text-[#9CA39C]">
          <span className="shrink-0">{isRtl ? 'السطوع' : 'Val'}</span>
          <input
            type="range"
            min={0}
            max={100}
            disabled={disabled}
            value={Math.round(hsva.v * 100)}
            aria-label={isRtl ? 'سطوع اللون' : 'Color brightness'}
            onChange={(e) =>
              commitHsva({
                ...hsva,
                v: Number(e.target.value) / 100,
                a: allowTransparent && hsva.a === 0 ? 1 : hsva.a,
              })
            }
            className="studio-focus-ring h-1.5 w-full cursor-pointer accent-[#A8FF35]"
          />
        </label>
      </div>

      {/* Hue Slider */}
      <div className="mt-3">
        <input
          type="range"
          min={0}
          max={360}
          disabled={disabled}
          value={hsva.h}
          aria-label={isRtl ? 'تدرج اللون' : 'Hue'}
          onChange={(e) =>
            commitHsva({
              ...hsva,
              h: Number(e.target.value),
              a: allowTransparent && hsva.a === 0 ? 1 : hsva.a,
            })
          }
          className="studio-focus-ring h-3 w-full cursor-pointer appearance-none rounded-full"
          style={{
            background:
              'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
          }}
        />
      </div>

      {/* Opacity / Alpha Slider */}
      {allowTransparent && (
        <div className="mt-3">
          <div
            className="relative h-3 w-full overflow-hidden rounded-full"
            style={CHECKERBOARD}
          >
            <div
              className="h-full w-full"
              style={{
                background: `linear-gradient(to right, transparent, ${hexOpaque})`,
              }}
            />
            <input
              type="range"
              min={0}
              max={100}
              disabled={disabled}
              value={Math.round(hsva.a * 100)}
              aria-label={isRtl ? 'الشفافية' : 'Opacity'}
              onChange={(e) =>
                commitHsva({ ...hsva, a: Number(e.target.value) / 100 })
              }
              className="studio-focus-ring absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#A8FF35] shadow"
              style={{ left: `${hsva.a * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Value Input + Format + Opacity */}
      <div className="mt-4 flex items-center gap-2">
        <div
          className={`flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border bg-[#090C09] px-2 ${
            inputError ? 'border-rose-500/70' : 'border-[#242B24]'
          }`}
        >
          <span
            aria-hidden="true"
            className="h-5 w-5 shrink-0 rounded border border-white/15"
            style={
              allowTransparent && hsva.a === 0
                ? CHECKERBOARD
                : { backgroundColor: hexOpaque, opacity: hsva.a }
            }
          />
          <input
            type="text"
            dir="ltr"
            disabled={disabled}
            aria-label={
              label
                ? `${label} (${format})`
                : isRtl
                  ? `قيمة اللون (${format})`
                  : `Color value (${format})`
            }
            aria-invalid={Boolean(inputError)}
            aria-describedby={inputError ? errorId : undefined}
            value={inputValue}
            onChange={(e) => {
              setDraftText(e.target.value);
              if (inputError) setInputError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitDraftText(draftText);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                setDraftText(null);
                setInputError(null);
              }
            }}
            onBlur={() => {
              if (draftText !== null) {
                const ok = commitDraftText(draftText);
                if (!ok) {
                  setDraftText(null);
                }
              }
            }}
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
          <button
            type="button"
            disabled={disabled}
            aria-label={isRtl ? 'نسخ' : 'Copy'}
            onClick={handleCopy}
            className="studio-focus-ring cursor-pointer rounded text-[#6B736B] hover:text-white"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#A8FF35]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <Dropdown
          value={format}
          onChange={(nextFmt) => {
            setDraftText(null);
            setInputError(null);
            setFormat(nextFmt);
          }}
          disabled={disabled}
          align="end"
          ariaLabel={isRtl ? 'تنسيق اللون' : 'Color format'}
          options={[
            { value: 'HEX', label: 'HEX' },
            { value: 'RGB', label: 'RGB' },
            { value: 'HSL', label: 'HSL' },
          ]}
          className="w-[78px] [&>button]:h-9 [&>button]:rounded-lg [&>button]:px-2 [&>button]:text-xs"
        />

        <div className="flex h-9 w-[54px] shrink-0 items-center justify-center rounded-lg border border-[#242B24] bg-[#090C09] font-mono text-xs text-[#E5E9E5]">
          {Math.round((allowTransparent ? hsva.a : 1) * 100)}%
        </div>
      </div>

      {inputError && (
        <p id={errorId} role="alert" className="mt-1.5 text-[11px] font-medium text-rose-400">
          {inputError}
        </p>
      )}

      {/* Swatches */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {swatches.map((s) => {
          const active =
            (!allowTransparent || hsva.a > 0) &&
            hexOpaque.toLowerCase() === s.toLowerCase();
          return (
            <button
              key={s}
              type="button"
              disabled={disabled}
              title={s}
              aria-label={s}
              aria-pressed={active}
              onClick={() => {
                const parsed = parseColorInput(s, 'HEX', { allowTransparent });
                if (parsed.valid) commitHsva(parsed.hsva);
              }}
              className={`studio-focus-ring h-7 w-7 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                active
                  ? 'border-[#A8FF35] ring-2 ring-[#A8FF35]/50'
                  : 'border-white/20'
              }`}
              style={{ backgroundColor: s }}
            />
          );
        })}
        <button
          type="button"
          disabled={disabled}
          title={isRtl ? 'حفظ اللون' : 'Save swatch'}
          aria-label={isRtl ? 'حفظ اللون' : 'Save swatch'}
          onClick={handleAddSwatch}
          className="studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2A332A] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35]"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Contrast Bar */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-[#242B24] bg-[#111511] px-3 py-2 text-[11px]">
        <div className="flex items-center gap-2">
          <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#A8FF35]" />
          <span className="font-semibold text-[#E5E9E5]">
            {ratio.toFixed(1)}:1 {isRtl ? 'تباين' : 'Contrast'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
              ratio >= 4.5
                ? 'border-[#A8FF35]/40 bg-[#A8FF35]/15 text-[#A8FF35]'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-400'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {wcagBadge}
          </span>
        </div>
        <span className="text-[#6B736B]">
          {isRtl ? 'على خلفية داكنة' : 'On Dark Base'}
        </span>
      </div>
    </div>
  );
}

export default ColorPicker;
