'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Pipette, Plus } from 'lucide-react';
import Dropdown from '@/components/dashboard/ui/Dropdown';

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

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function hsvToRgb(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  };
  return {
    r: Math.round(f(5) * 255),
    g: Math.round(f(3) * 255),
    b: Math.round(f(1) * 255),
  };
}

function rgbToHsv(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h: Math.round(h), s: max === 0 ? 0 : d / max, v: max };
}

function rgbToHex(r, g, b, a = 1) {
  const toHex = (x) =>
    clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0');
  const base = `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  if (a < 1) return `${base}${toHex(a * 255).toUpperCase()}`;
  return base;
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function parseColorToHsva(input) {
  if (!input || input === 'transparent') {
    return { h: 86, s: 0.79, v: 1, a: 0 };
  }
  const clean = String(input).trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      ...rgbToHsv(
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ),
      a: 1,
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      ...rgbToHsv(
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ),
      a: 1,
    };
  }
  if (/^[0-9a-fA-F]{8}$/.test(clean)) {
    return {
      ...rgbToHsv(
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ),
      a: Number((parseInt(clean.slice(6, 8), 16) / 255).toFixed(2)),
    };
  }
  return { h: 86, s: 0.79, v: 1, a: 1 };
}

function relativeLuminance(r, g, b) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatioOnDark(r, g, b) {
  const l1 = relativeLuminance(r, g, b);
  const l2 = relativeLuminance(13, 17, 13); // #0D110D
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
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
  const canvasRef = useRef(null);
  const nativeRef = useRef(null);

  const [prevValue, setPrevValue] = useState(value);
  const [hsva, setHsva] = useState(() => parseColorToHsva(value));
  const hsvaRef = useRef(hsva);
  const [format, setFormat] = useState('HEX');
  const [draftText, setDraftText] = useState(null);
  const [copied, setCopied] = useState(false);
  const [swatches, setSwatches] = useState(initialSwatches);

  if (value !== prevValue) {
    setPrevValue(value);
    setHsva(parseColorToHsva(value));
  }

  useEffect(() => {
    hsvaRef.current = hsva;
  }, [hsva]);

  const rgb = useMemo(() => hsvToRgb(hsva.h, hsva.s, hsva.v), [hsva]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const hexOpaque = useMemo(() => rgbToHex(rgb.r, rgb.g, rgb.b, 1), [rgb]);
  const ratio = useMemo(() => contrastRatioOnDark(rgb.r, rgb.g, rgb.b), [rgb]);
  const wcagBadge = ratio >= 7 ? 'AAA Pass' : ratio >= 4.5 ? 'AA Pass' : 'Low';

  const formattedValue = useMemo(() => {
    if (format === 'RGB') return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
    if (format === 'HSL') return `${hsl.h}, ${hsl.s}%, ${hsl.l}%`;
    return hexOpaque;
  }, [format, rgb, hsl, hexOpaque]);

  const inputValue =
    draftText !== null
      ? draftText
      : hsva.a === 0
        ? isRtl
          ? 'شفاف'
          : 'Transparent'
        : formattedValue;

  const commitHsva = useCallback(
    (next) => {
      hsvaRef.current = next;
      setHsva(next);
      setDraftText(null);
      if (allowTransparent && next.a === 0) {
        onChange?.('transparent');
      } else {
        const nextRgb = hsvToRgb(next.h, next.s, next.v);
        onChange?.(rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b, next.a));
      }
    },
    [allowTransparent, onChange]
  );

  const updateCanvasFromPointer = useCallback(
    (clientX, clientY) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const s = clamp((clientX - rect.left) / rect.width, 0, 1);
      const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
      const prev = hsvaRef.current;
      const next = { ...prev, s, v, a: prev.a === 0 ? 1 : prev.a };
      hsvaRef.current = next;
      setDraftText(null);
      setHsva(next);
      const nextRgb = hsvToRgb(next.h, next.s, next.v);
      onChange?.(rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b, next.a));
    },
    [onChange]
  );

  const handleCanvasPointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    updateCanvasFromPointer(e.clientX, e.clientY);
    const onMove = (ev) => updateCanvasFromPointer(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleEyedropper = async () => {
    if (disabled) return;
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const result = await new window.EyeDropper().open();
        if (result?.sRGBHex) commitHsva(parseColorToHsva(result.sRGBHex));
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
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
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
      className={`w-full rounded-2xl border border-[#242B24] bg-[#0D110D] p-4 text-[#E5E9E5] ${disabled ? 'pointer-events-none opacity-45' : ''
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
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] focus:outline-none"
        >
          <Pipette aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
        <input
          ref={nativeRef}
          type="color"
          tabIndex={-1}
          value={hexOpaque}
          onChange={(e) => commitHsva(parseColorToHsva(e.target.value))}
          className="hidden"
        />
      </div>

      {/* 2D Saturation / Brightness Canvas */}
      <div
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="relative h-44 w-full touch-none select-none cursor-crosshair overflow-hidden rounded-xl border border-[#242B24]"
        style={{
          backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
          backgroundImage:
            'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
        }}
      >
        <span
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/60"
          style={{
            left: `${hsva.s * 100}%`,
            top: `${(1 - hsva.v) * 100}%`,
            backgroundColor: hexOpaque,
          }}
        />
      </div>

      {/* Hue Slider */}
      <div className="mt-4">
        <input
          type="range"
          min={0}
          max={360}
          disabled={disabled}
          value={hsva.h}
          aria-label="Hue"
          onChange={(e) =>
            commitHsva({
              ...hsva,
              h: Number(e.target.value),
              a: hsva.a === 0 ? 1 : hsva.a,
            })
          }
          className="h-3 w-full cursor-pointer appearance-none rounded-full"
          style={{
            background:
              'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
          }}
        />
      </div>

      {/* Opacity / Alpha Slider */}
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
            aria-label="Opacity"
            onChange={(e) =>
              commitHsva({ ...hsva, a: Number(e.target.value) / 100 })
            }
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <span
            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#A8FF35] shadow"
            style={{ left: `${hsva.a * 100}%` }}
          />
        </div>
      </div>

      {/* Value Input + Format + Opacity */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#242B24] bg-[#090C09] px-2">
          <span
            className="h-5 w-5 shrink-0 rounded border border-white/15"
            style={
              hsva.a === 0
                ? CHECKERBOARD
                : { backgroundColor: hexOpaque, opacity: hsva.a }
            }
          />
          <input
            type="text"
            dir="ltr"
            disabled={disabled}
            value={inputValue}
            onChange={(e) => setDraftText(e.target.value)}
            onBlur={() => {
              if (draftText !== null && format === 'HEX') {
                commitHsva(parseColorToHsva(draftText));
              }
              setDraftText(null);
            }}
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
          <button
            type="button"
            disabled={disabled}
            aria-label={isRtl ? 'نسخ' : 'Copy'}
            onClick={handleCopy}
            className="cursor-pointer text-[#6B736B] hover:text-white focus:outline-none"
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
            setFormat(nextFmt);
          }}
          disabled={disabled}
          align="end"
          ariaLabel="Color format"
          options={[
            { value: 'HEX', label: 'HEX' },
            { value: 'RGB', label: 'RGB' },
            { value: 'HSL', label: 'HSL' },
          ]}
          className="w-[78px] [&>button]:h-9 [&>button]:rounded-lg [&>button]:px-2 [&>button]:text-xs"
        />

        <div className="flex h-9 w-[54px] shrink-0 items-center justify-center rounded-lg border border-[#242B24] bg-[#090C09] font-mono text-xs text-[#E5E9E5]">
          {Math.round(hsva.a * 100)}%
        </div>
      </div>

      {/* Swatches */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {swatches.map((s) => {
          const active =
            hsva.a > 0 && hexOpaque.toLowerCase() === s.toLowerCase();
          return (
            <button
              key={s}
              type="button"
              disabled={disabled}
              title={s}
              aria-label={s}
              aria-pressed={active}
              onClick={() => commitHsva(parseColorToHsva(s))}
              className={`h-7 w-7 cursor-pointer rounded-full border transition-transform hover:scale-110 focus:outline-none ${active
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
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2A332A] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] focus:outline-none"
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
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${ratio >= 4.5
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
