'use client';

import { useState } from 'react';
import { Eye, Palette, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  AccordionSection,
  Badge,
  Button,
  FieldWrapper,
  Input,
} from '../../../ui';
import { THEME_DISPLAY_DEFAULTS } from '../builderSerializer';
import {
  ACCENT_PRESETS,
  getReadableTextColor,
  hasResettableThemeSettings,
  isValidThemeHexColor,
  parseCoverOverlay,
  resetThemeSettings,
  toColorPickerValue,
  updateThemeSettings,
} from '../shared/themeUtils';

function readErrorMessage(errors, key) {
  const val = errors?.[key];
  if (!val) return undefined;
  return Array.isArray(val) ? val[0] : val;
}

export default function ProjectThemeInspector({
  themeSettings = null,
  onChangeTheme,
  projectTitle = '',
  coverUrl = null,
  errors = {},
  isRtl = false,
  t,
}) {
  const copy = t?.builder?.theme || {};
  const [openSections, setOpenSections] = useState({
    accent: true,
    display: true,
  });
  const [collapsedForErrors, setCollapsedForErrors] = useState({});
  const [failedCoverUrl, setFailedCoverUrl] = useState(null);

  const canReset = hasResettableThemeSettings(themeSettings);

  const accentRaw =
    typeof themeSettings?.accentColor === 'string' ? themeSettings.accentColor : '';
  const isAccentValid = isValidThemeHexColor(accentRaw);
  const effectiveAccent =
    accentRaw && isAccentValid
      ? accentRaw.trim()
      : THEME_DISPLAY_DEFAULTS.accentColor;

  const serverAccentError = readErrorMessage(errors, 'theme_settings.accentColor');
  const accentError =
    serverAccentError ||
    (accentRaw && !isAccentValid ? copy.invalidHex : undefined);

  const parsedOverlay = parseCoverOverlay(themeSettings?.coverOverlay);
  const hasInvalidOverlay =
    themeSettings?.coverOverlay !== undefined &&
    themeSettings?.coverOverlay !== null &&
    themeSettings?.coverOverlay !== '' &&
    parsedOverlay === null;
  const overlayValue =
    parsedOverlay !== null ? parsedOverlay : THEME_DISPLAY_DEFAULTS.coverOverlay;
  const overlayPercent = Math.round(overlayValue * 100);

  const serverOverlayError = readErrorMessage(errors, 'theme_settings.coverOverlay');
  const overlayError =
    serverOverlayError || (hasInvalidOverlay ? copy.invalidOverlay : undefined);

  const showTocError = readErrorMessage(errors, 'theme_settings.showToc');
  const rootThemeError = readErrorMessage(errors, 'theme_settings');

  const showTocValue =
    typeof themeSettings?.showToc === 'boolean'
      ? themeSettings.showToc
      : THEME_DISPLAY_DEFAULTS.showToc;

  const accentErrCount = accentError ? 1 : 0;
  const displayErrCount = (overlayError ? 1 : 0) + (showTocError ? 1 : 0);

  const isSectionOpen = (key, errCount) =>
    Boolean(
      openSections[key] || (errCount > 0 && collapsedForErrors[key] !== errors)
    );

  const toggleSection = (key, errCount) => {
    const currentlyOpen = isSectionOpen(key, errCount);
    setOpenSections((prev) => ({ ...prev, [key]: !currentlyOpen }));
    if (currentlyOpen && errCount > 0) {
      setCollapsedForErrors((prev) => ({ ...prev, [key]: errors }));
    }
  };

  const handleAccentChange = (nextVal) => {
    const trimmed = nextVal.trim();
    onChangeTheme?.(
      updateThemeSettings(themeSettings, {
        accentColor: trimmed || null,
      })
    );
  };

  const handleOverlayChange = (raw) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(1, Math.max(0, parsed));
    onChangeTheme?.(
      updateThemeSettings(themeSettings, {
        coverOverlay: Number(clamped.toFixed(2)),
      })
    );
  };

  const handleToggleToc = () => {
    onChangeTheme?.(
      updateThemeSettings(themeSettings, {
        showToc: !showTocValue,
      })
    );
  };

  const handleReset = () => {
    if (!canReset) return;
    onChangeTheme?.(resetThemeSettings(themeSettings));
  };

  const previewTextColor = getReadableTextColor(effectiveAccent);
  const showCoverImg = Boolean(coverUrl && failedCoverUrl !== coverUrl);

  return (
    <div className="space-y-3">
      {rootThemeError && (
        <p
          role="alert"
          className="rounded-lg border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]/50 px-3 py-2 text-xs font-medium text-[var(--studio-danger)]"
        >
          {rootThemeError}
        </p>
      )}

      {/* Local Theme Mini Preview */}
      <div className="overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)]">
        <div className="relative h-28 w-full overflow-hidden bg-[var(--studio-bg)]">
          {showCoverImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt=""
              onError={() => setFailedCoverUrl(coverUrl)}
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black transition-opacity motion-reduce:transition-none"
            style={{ opacity: overlayValue }}
          />
          {/* Subtle bottom text scrim ensures title contrast even at 0% coverOverlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase"
                style={{
                  backgroundColor: effectiveAccent,
                  color: previewTextColor,
                }}
              >
                {copy.previewBadge}
              </span>
              {showTocValue && (
                <span className="rounded border border-white/20 bg-black/55 px-1.5 py-0.5 font-mono text-[9px] text-zinc-200">
                  {copy.previewTocBadge}
                </span>
              )}
            </div>
            <p className="truncate text-xs font-bold text-white drop-shadow-sm">
              {projectTitle || copy.untitledPlaceholder}
            </p>
          </div>
        </div>
        <p className="border-t border-[var(--studio-border)] px-3 py-2 text-[10px] text-[var(--studio-muted)]">
          {copy.previewDisclaimer}
        </p>
      </div>

      {/* Accent Color Section */}
      <AccordionSection
        id="theme-accent"
        icon={Palette}
        title={copy.accentTitle}
        description={copy.accentDesc}
        open={isSectionOpen('accent', accentErrCount)}
        onToggle={() => toggleSection('accent', accentErrCount)}
        errorCount={accentErrCount}
        badge={
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 rounded-full border border-white/20"
            style={{ backgroundColor: effectiveAccent }}
          />
        }
      >
        <div className="space-y-3">
          <FieldWrapper label={copy.accentHexLabel} error={accentError}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label={copy.colorPickerAria}
                value={toColorPickerValue(accentRaw || effectiveAccent)}
                onChange={(e) => handleAccentChange(e.target.value)}
                className="studio-focus-ring h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-[var(--studio-border-control)] bg-transparent p-0.5"
              />
              <Input
                dir="ltr"
                value={accentRaw}
                onChange={(e) => handleAccentChange(e.target.value)}
                placeholder={THEME_DISPLAY_DEFAULTS.accentColor}
                className="h-9 font-mono text-xs"
              />
            </div>
          </FieldWrapper>

          <div className="space-y-1.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--studio-muted)] rtl:tracking-normal">
              {copy.presetsLabel}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {ACCENT_PRESETS.map((hex) => {
                const selected = accentRaw.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={hex}
                    aria-pressed={selected}
                    title={hex}
                    onClick={() => handleAccentChange(hex)}
                    className={`studio-focus-ring h-6 w-6 cursor-pointer rounded-full border transition-transform motion-reduce:transition-none ${
                      selected
                        ? 'scale-110 border-white ring-2 ring-white/30'
                        : 'border-white/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </AccordionSection>

      {/* Cover Overlay & TOC */}
      <AccordionSection
        id="theme-display"
        icon={SlidersHorizontal}
        title={copy.displayTitle}
        description={copy.displayDesc}
        open={isSectionOpen('display', displayErrCount)}
        onToggle={() => toggleSection('display', displayErrCount)}
        errorCount={displayErrCount}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor="theme-cover-overlay"
                className="font-semibold text-[var(--studio-text-secondary)]"
              >
                {copy.overlayLabel}
              </label>
              <Badge variant="neutral" mono>
                {overlayPercent}%
              </Badge>
            </div>
            <input
              id="theme-cover-overlay"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={overlayValue}
              aria-valuetext={`${overlayPercent}%`}
              onChange={(e) => handleOverlayChange(e.target.value)}
              className="w-full cursor-pointer accent-[var(--studio-accent)]"
            />
            {overlayError ? (
              <p role="alert" className="text-xs font-medium text-[var(--studio-danger)]">
                {overlayError}
              </p>
            ) : (
              <p className="text-[10px] text-[var(--studio-muted)]">
                {copy.overlayHint}
              </p>
            )}
          </div>

          <div className="space-y-1.5 border-t border-[var(--studio-border)] pt-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye
                  className="h-3.5 w-3.5 text-[var(--studio-muted)]"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-[var(--studio-text-secondary)]">
                  {copy.showTocLabel}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showTocValue}
                aria-label={copy.showTocLabel}
                onClick={handleToggleToc}
                className={`studio-focus-ring relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  showTocValue
                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]'
                    : 'border-[var(--studio-border-hover)] bg-white/[0.06]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform motion-reduce:transition-none ${
                    showTocValue
                      ? `translate-x-5 bg-[var(--studio-accent)] ${isRtl ? '-translate-x-5' : ''}`
                      : `translate-x-1 bg-[var(--studio-muted)] ${isRtl ? '-translate-x-1' : ''}`
                  }`}
                />
              </button>
            </div>
            {showTocError && (
              <p role="alert" className="text-xs font-medium text-[var(--studio-danger)]">
                {showTocError}
              </p>
            )}
          </div>
        </div>
      </AccordionSection>

      {/* Reset to Defaults */}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        leftIcon={RotateCcw}
        disabled={!canReset}
        onClick={handleReset}
        className="w-full"
      >
        {copy.resetDefaults}
      </Button>
    </div>
  );
}
