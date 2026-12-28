'use client';

import { useState } from 'react';
import { ImageOff, Loader2, Search } from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  FilterPill,
  Input,
  LoadingState,
  ViewModeSwitcher,
} from '../../../ui';
import { filterGalleryAssets, parsePositiveMediaId } from '../shared/mediaUsageUtils';
import MediaAssetCard from './MediaAssetCard';

export default function MediaLibrary({
  gallery = [],
  usageMap = new Map(),
  isLoading = false,
  isFetching = false,
  loadError = null,
  onRetry,
  busy = false,
  onMoveAsset,
  onPreviewAsset,
  onDeleteAsset,
  isRtl = false,
  t,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'in_use' | 'unused'
  const [viewMode, setViewMode] = useState('grid');

  const copy = t?.builder?.media || {};
  const isFiltered = Boolean(search.trim()) || filter !== 'all';

  if (isLoading) {
    return (
      <LoadingState
        rows={3}
        label={copy.loadingGallery || (isRtl ? 'جارٍ تحميل المعرض...' : 'Loading gallery...')}
      />
    );
  }

  if (loadError) {
    return (
      <ErrorState
        title={copy.galleryErrorTitle || (isRtl ? 'تعذر تحميل المعرض' : 'Unable to load gallery')}
        message={loadError?.message || copy.galleryErrorDesc}
        onRetry={onRetry}
      />
    );
  }

  const inUseCount = gallery.filter((item) => {
    const id = parsePositiveMediaId(item?.id);
    return id !== null && usageMap.get(id)?.isInUse;
  }).length;
  const unusedCount = gallery.filter((item) => {
    const id = parsePositiveMediaId(item?.id);
    const u = id !== null ? usageMap.get(id) : null;
    return Boolean(u && u.inventoryTrusted && !u.isInUse);
  }).length;

  const filtered = filterGalleryAssets(gallery, usageMap, { search, filter });

  return (
    <div className="@container space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={copy.searchAria || (isRtl ? 'بحث في المعرض' : 'Search gallery')}
            placeholder={copy.searchPlaceholder || (isRtl ? 'ابحث بـ #ID...' : 'Search by #ID...')}
            className="h-9 ps-8 text-xs"
          />
        </div>
        <ViewModeSwitcher
          value={viewMode}
          onChange={setViewMode}
          gridLabel={copy.viewGrid || (isRtl ? 'شبكة' : 'Grid')}
          tableLabel={copy.viewList || (isRtl ? 'قائمة' : 'List')}
          className="h-9"
        />
      </div>

      {/* Filter Pills + Refresh indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <FilterPill
            active={filter === 'all'}
            count={gallery.length}
            onClick={() => setFilter('all')}
          >
            {copy.filterAll || (isRtl ? 'الكل' : 'All')}
          </FilterPill>
          <FilterPill
            active={filter === 'in_use'}
            count={inUseCount}
            onClick={() => setFilter('in_use')}
          >
            {copy.filterInUse || (isRtl ? 'مستخدم' : 'In Use')}
          </FilterPill>
          <FilterPill
            active={filter === 'unused'}
            count={unusedCount}
            onClick={() => setFilter('unused')}
          >
            {copy.filterUnused || (isRtl ? 'غير مستخدم' : 'Unused')}
          </FilterPill>
        </div>

        {isFetching && (
          <span className="inline-flex items-center gap-1 text-[10px] text-[var(--studio-muted)]">
            <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            <span>{copy.refreshing || (isRtl ? 'تحديث...' : 'Syncing...')}</span>
          </span>
        )}
      </div>

      {isFiltered && gallery.length > 1 && (
        <p className="text-[10px] text-[var(--studio-muted)]">
          {copy.reorderDisabledFiltered}
        </p>
      )}

      {/* Assets */}
      {gallery.length === 0 ? (
        <EmptyState
          icon={ImageOff}
          title={copy.emptyGallery || (isRtl ? 'المعرض فارغ' : 'No gallery images yet')}
          className="py-8"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title={copy.noMatches || (isRtl ? 'لا توجد نتائج مطابقة' : 'No matching images')}
          className="py-8"
        />
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-2.5 @xs:grid-cols-2'
              : 'space-y-2'
          }
        >
          {filtered.map((item) => {
            const fullIdx = gallery.findIndex(
              (g) => Number(g.id) === Number(item.id)
            );
            return (
              <MediaAssetCard
                key={item.id}
                item={item}
                usage={usageMap.get(parsePositiveMediaId(item.id))}
                viewMode={viewMode}
                canMoveEarlier={fullIdx > 0}
                canMoveLater={fullIdx >= 0 && fullIdx < gallery.length - 1}
                reorderDisabled={isFiltered}
                busy={busy}
                onMoveEarlier={() => onMoveAsset?.(item.id, -1, isFiltered)}
                onMoveLater={() => onMoveAsset?.(item.id, 1, isFiltered)}
                onPreview={() => onPreviewAsset?.(item)}
                onDelete={() => onDeleteAsset?.(item)}
                isRtl={isRtl}
                t={t}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
