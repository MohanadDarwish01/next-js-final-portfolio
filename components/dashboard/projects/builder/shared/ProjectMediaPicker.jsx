'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ImageOff,
  Loader2,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { EmptyState } from '../../../ui';
import { Dropdown } from '../../../ui/Dropdown';
import { useDashboardLocale } from '../../../i18n';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';

function formatFileName(name = '') {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function getMediaDisplayName(item) {
  if (!item) return '';
  if (typeof item.file_name === 'string' && item.file_name.trim()) {
    return formatFileName(item.file_name.trim());
  }
  if (typeof item.filename === 'string' && item.filename.trim()) {
    return formatFileName(item.filename.trim());
  }
  if (typeof item.name === 'string' && item.name.trim()) {
    return formatFileName(item.name.trim());
  }
  if (typeof item.url === 'string' && item.url.trim()) {
    const clean = item.url.split('?')[0];
    const lastSegment = clean.split('/').filter(Boolean).pop();
    if (lastSegment) return formatFileName(lastSegment);
  }
  return `Media #${item.id}`;
}

function isVideoMedia(item) {
  const mime = String(item?.mime_type || item?.type || '').toLowerCase();
  if (mime.startsWith('video/')) return true;
  const url = String(item?.url || '').toLowerCase().split('?')[0];
  return /\.(mp4|webm|mov|m4v|ogg)$/.test(url);
}

function PickerThumb({ id, url, className = 'h-full w-full object-cover' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const displayUrl = resolveDashboardMediaUrl(url);
  if (!displayUrl || failedUrl === displayUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#090C09] text-amber-400">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={displayUrl}
      alt={`Gallery #${id}`}
      draggable={false}
      onError={() => setFailedUrl(displayUrl)}
      className={className}
    />
  );
}

export default function ProjectMediaPicker({
  open = false,
  mode = 'single', // 'single' | 'multiple'
  multiple,
  maxSelect,
  maxSelection,
  gallery = [],
  initialSelectedIds = [],
  usedIds = null,
  isNew = false,
  isUploading = false,
  onUploadFiles = null,
  onApply,
  onConfirm,
  onClose,
}) {
  const { isRtl, t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;

  const isMultiple =
    typeof multiple === 'boolean' ? multiple : mode === 'multiple';
  const cap = !isMultiple
    ? 1
    : Math.max(1, Number(maxSelection ?? maxSelect ?? 20) || 20);
  const commitSelection = onConfirm || onApply;

  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const fileInputRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [draftIds, setDraftIds] = useState(() =>
    (Array.isArray(initialSelectedIds) ? initialSelectedIds : [])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id >= 1)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'images' | 'videos' | 'used' | 'unused'
  const [sortMode, setSortMode] = useState('newest'); // 'newest' | 'oldest' | 'id_asc' | 'name_asc'
  const [isDragOver, setIsDragOver] = useState(false);

  const usedIdSet = useMemo(() => {
    if (usedIds instanceof Set) {
      return new Set(Array.from(usedIds).map((id) => Number(id)));
    }
    if (Array.isArray(usedIds)) {
      return new Set(usedIds.map((id) => Number(id)));
    }
    return new Set();
  }, [usedIds]);

  const galleryById = useMemo(() => {
    const map = new Map();
    (Array.isArray(gallery) ? gallery : []).forEach((item) => {
      if (item?.id) map.set(Number(item.id), item);
    });
    return map;
  }, [gallery]);

  const filteredGallery = useMemo(() => {
    const list = Array.isArray(gallery) ? [...gallery] : [];
    const rawQuery = searchQuery.trim().toLowerCase();
    const normalizedIdQuery = rawQuery.replace(/^#/, '');

    const filtered = list.filter((item) => {
      const id = Number(item?.id);
      const video = isVideoMedia(item);
      if (filterMode === 'images' && video) return false;
      if (filterMode === 'videos' && !video) return false;
      if (filterMode === 'used' && !usedIdSet.has(id)) return false;
      if (filterMode === 'unused' && usedIdSet.has(id)) return false;

      if (!rawQuery) return true;
      const name = getMediaDisplayName(item).toLowerCase();
      return (
        name.includes(rawQuery) ||
        (normalizedIdQuery && String(id).includes(normalizedIdQuery))
      );
    });

    filtered.sort((a, b) => {
      const idA = Number(a?.id) || 0;
      const idB = Number(b?.id) || 0;
      if (sortMode === 'oldest') {
        const timeA = a?.created_at ? Date.parse(a.created_at) : idA;
        const timeB = b?.created_at ? Date.parse(b.created_at) : idB;
        return timeA - timeB || idA - idB;
      }
      if (sortMode === 'id_asc') {
        return idA - idB;
      }
      if (sortMode === 'name_asc') {
        return getMediaDisplayName(a).localeCompare(getMediaDisplayName(b));
      }
      // 'newest' (default)
      const timeA = a?.created_at ? Date.parse(a.created_at) : idA;
      const timeB = b?.created_at ? Date.parse(b.created_at) : idB;
      return timeB - timeA || idB - idA;
    });

    return filtered;
  }, [gallery, searchQuery, filterMode, sortMode, usedIdSet]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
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
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    // Capture phase so Escape closes ONLY the picker, not underlying mobile Inspector drawer
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const canUpload = !isNew && typeof onUploadFiles === 'function';

  const handleFilesSelected = async (fileList) => {
    if (!canUpload || isUploading || !fileList?.length) return;
    const addedIds = await onUploadFiles(fileList);
    if (!isMountedRef.current || !Array.isArray(addedIds) || addedIds.length === 0) return;

    const normalized = addedIds
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id >= 1);
    if (!normalized.length) return;

    setDraftIds((prev) => {
      if (!isMultiple || cap === 1) {
        return [normalized[0]];
      }
      const next = [...prev];
      for (const id of normalized) {
        if (next.length >= cap) break;
        if (!next.includes(id)) next.push(id);
      }
      return next;
    });
  };

  const toggleItem = (rawId) => {
    const id = Number(rawId);
    if (!isMultiple || cap === 1) {
      setDraftIds([id]);
      return;
    }
    setDraftIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= cap) return prev;
      return [...prev, id];
    });
  };

  const removeFromDraft = (rawId) => {
    const id = Number(rawId);
    setDraftIds((prev) => prev.filter((item) => item !== id));
  };

  const filterOptions = [
    { id: 'all', label: mb.filterAll || 'All' },
    { id: 'images', label: mb.filterImages || 'Images' },
    { id: 'videos', label: mb.filterVideos || 'Videos' },
    { id: 'used', label: mb.filterUsed || 'Used' },
    { id: 'unused', label: mb.filterUnused || 'Unused' },
  ];

  return createPortal(
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={mb.selectProjectMedia}
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          if (!canUpload || isUploading) return;
          if (!e.dataTransfer?.types?.includes('Files')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          if (!isDragOver) setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget.contains(e.relatedTarget)) return;
          setIsDragOver(false);
        }}
        onDrop={(e) => {
          setIsDragOver(false);
          if (!canUpload || isUploading) return;
          if (e.dataTransfer?.files?.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            handleFilesSelected(e.dataTransfer.files);
          }
        }}
        className={`flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border bg-[#0D110D] text-[#E5E9E5] shadow-2xl transition-colors ${
          isDragOver
            ? 'border-[#A8FF35] ring-2 ring-[#A8FF35]/40'
            : 'border-[#242B24]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple={isMultiple}
          disabled={!canUpload || isUploading}
          onChange={(e) => {
            if (e.target.files?.length) {
              handleFilesSelected(e.target.files);
            }
            e.target.value = '';
          }}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F261F] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-bold text-white">
              {mb.pickerTitle}
            </h3>
            <span className="rounded-full border border-[#A8FF35]/40 bg-[#A8FF35]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#A8FF35]">
              {draftIds.length} / {cap} {mb.selectedCount || 'Selected'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {canUpload && (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#2A332A] bg-[#161C16] px-3 text-xs font-semibold text-[#E5E9E5] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] focus:outline-none focus:border-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isUploading ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isUploading
                    ? mb.uploadingImage || 'Uploading...'
                    : `+ ${mb.uploadNew || 'Upload New'}`}
                </span>
              </button>
            )}

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={mb.closePicker}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#3A463A] hover:text-white focus:outline-none focus:border-[#A8FF35]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        {!isNew && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#1F261F] bg-[#0B0E0B] px-5 py-2.5">
            <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B736B]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  mb.searchMediaPlaceholder || 'Search by name or #ID...'
                }
                aria-label={
                  mb.searchMediaPlaceholder || 'Search by name or #ID'
                }
                className="h-8 w-full rounded-lg border border-[#242B24] bg-[#090C09] pe-2.5 ps-8 text-xs text-[#E5E9E5] placeholder:text-[#6B736B] focus:border-[#A8FF35] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {filterOptions.map((opt) => {
                const active = filterMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilterMode(opt.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition-colors focus:outline-none ${
                      active
                        ? 'border border-transparent bg-[#A8FF35] font-bold text-[#0B0E0B]'
                        : 'border border-[#242B24] bg-[#141A14] font-semibold text-[#9CA39C] hover:border-[#3A463A] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <Dropdown
                value={sortMode}
                onChange={(nextSort) => setSortMode(nextSort)}
                ariaLabel="Sort media"
                align="end"
                options={[
                  { value: 'newest', label: mb.sortNewest || 'Newest First' },
                  { value: 'oldest', label: mb.sortOldest || 'Oldest First' },
                  { value: 'id_asc', label: mb.sortIdAsc || 'ID Ascending' },
                  { value: 'name_asc', label: mb.sortNameAsc || 'Name A–Z' },
                ]}
                className="ms-1 min-w-[140px] [&>button]:h-8 [&>button]:rounded-lg [&>button]:border-[#242B24] [&>button]:bg-[#090C09] [&>button]:px-2.5 [&>button]:text-[11px]"
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {isNew ? (
            <EmptyState
              icon={ImageOff}
              title={mb.saveProjectFirst}
              description={mb.saveProjectFirstDesc}
            />
          ) : !gallery.length && !canUpload ? (
            <EmptyState
              icon={ImageOff}
              title={mb.galleryEmpty}
              description={mb.galleryEmptyDesc}
            />
          ) : filteredGallery.length === 0 && !canUpload ? (
            <EmptyState
              icon={ImageOff}
              title={mb.noMatchingMedia || 'No media matches your filter'}
              description={mb.galleryEmptyDesc}
            />
          ) : (
            <div className="space-y-3">
              {filteredGallery.length === 0 && gallery.length > 0 && (
                <p className="rounded-lg border border-dashed border-[#242B24] py-4 text-center text-xs text-[#9CA39C]">
                  {mb.noMatchingMedia || 'No media matches your filter'}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {filteredGallery.map((item) => {
                  const id = Number(item.id);
                  const selectedIndex = draftIds.indexOf(id);
                  const isSelected = selectedIndex >= 0;
                  const disabled =
                    !isSelected && isMultiple && draftIds.length >= cap;
                  const fileName = getMediaDisplayName(item);
                  const dims =
                    item?.width && item?.height
                      ? `${item.width}×${item.height}`
                      : null;

                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      onClick={() => toggleItem(id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl bg-[#121612] text-start transition-all motion-reduce:transition-none focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 ${
                        isSelected
                          ? 'border-2 border-[#A8FF35] ring-2 ring-[#A8FF35]/20'
                          : 'border border-[#222922] hover:border-[#3A463A]'
                      }`}
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#090C09]">
                        <PickerThumb id={id} url={item.url} />
                        <span
                          dir="ltr"
                          className="absolute bottom-1.5 start-1.5 rounded-md border border-white/10 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm"
                        >
                          #{id}
                        </span>
                        {isSelected && (
                          <span className="absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#A8FF35] font-mono text-xs font-bold text-[#0B0E0B] shadow-md">
                            {selectedIndex + 1}
                          </span>
                        )}
                      </div>

                      <div className="flex w-full items-center justify-between gap-2 border-t border-[#1F261F] px-2.5 py-1.5">
                        <span className="min-w-0 truncate text-xs text-[#9CA39C]">
                          {fileName}
                        </span>
                        {dims && (
                          <span
                            dir="ltr"
                            className="shrink-0 font-mono text-[10px] text-[#6B736B]"
                          >
                            {dims}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

                {canUpload && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#2A332A] bg-[#121612]/60 p-3 text-center text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:bg-[#A8FF35]/10 hover:text-[#A8FF35] focus:outline-none focus:border-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isUploading ? (
                      <Loader2
                        className="h-5 w-5 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    )}
                    <span className="text-xs font-semibold">
                      {isUploading
                        ? mb.uploadingImage || 'Uploading...'
                        : mb.addMediaTile || 'Add Media'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Selection Tray */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1F261F] bg-[#0B0E0B] px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {draftIds.length > 0 && (
              <>
                <div className="flex items-center gap-1.5">
                  {draftIds.map((id, idx) => {
                    const item = galleryById.get(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => removeFromDraft(id)}
                        title={`#${id}`}
                        aria-label={`Remove #${id}`}
                        className="group relative h-9 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md border border-[#A8FF35] bg-[#121612] focus:outline-none"
                      >
                        <PickerThumb id={id} url={item?.url} />
                        <span className="absolute end-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#A8FF35] font-mono text-[9px] font-bold text-[#0B0E0B]">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setDraftIds([])}
                  className="shrink-0 cursor-pointer rounded-md border border-[#242B24] bg-[#141A14] px-2.5 py-1 text-[11px] font-medium text-[#9CA39C] transition-colors hover:border-rose-500/50 hover:text-rose-400 focus:outline-none"
                >
                  {mb.clearAll || 'Clear All'} ({draftIds.length})
                </button>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-8 cursor-pointer rounded-lg border border-[#242B24] bg-transparent px-3 text-xs font-semibold text-[#9CA39C] transition-colors hover:border-[#3A463A] hover:text-white focus:outline-none"
            >
              {mb.cancel}
            </button>
            <button
              type="button"
              disabled={isNew || isUploading}
              onClick={() => {
                commitSelection?.(draftIds);
                onClose?.();
              }}
              className="h-8 cursor-pointer rounded-lg bg-[#A8FF35] px-3.5 text-xs font-bold text-[#0B0E0B] transition-all hover:brightness-105 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
            >
              {mb.applySelection} ({draftIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
