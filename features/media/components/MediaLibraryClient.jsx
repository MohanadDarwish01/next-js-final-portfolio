'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  Film,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Music,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import {
  createMediaAsset,
  deleteMediaAsset,
  getMediaAssets,
} from '../services/media.service';

export default function MediaLibraryClient({
  isModal = false,
  onSelectAsset = null,
  onClose = null,
  allowedKinds = null,
}) {
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const createdObjectUrlsRef = useRef([]);

  const fetchAssets = useCallback(async () => {
    const res = await getMediaAssets({ search, kind });
    return allowedKinds
      ? res.items.filter((a) => allowedKinds.includes(a.kind))
      : res.items;
  }, [search, kind, allowedKinds]);

  const loadAssets = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await fetchAssets();
      setAssets(items);
    } finally {
      setIsLoading(false);
    }
  }, [fetchAssets]);

  useEffect(() => {
    let cancelled = false;
    fetchAssets().then((items) => {
      if (!cancelled) {
        setAssets(items);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAssets]);

  // Revoke any browser Object URLs on unmount to avoid memory leaks
  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(objectUrl);

    const detectedKind = file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('audio/')
        ? 'audio'
        : file.type === 'application/pdf'
          ? 'pdf'
          : 'image';

    const created = await createMediaAsset({
      filename: file.name,
      title: file.name.replace(/\.[^/.]+$/, ''),
      url: objectUrl,
      mimeType: file.type || 'image/png',
      kind: detectedKind,
      sizeBytes: file.size,
      isLocalPreview: true,
    });

    toast.success(`Added "${created.title}" (local preview URL)`);
    await loadAssets();
    setSelectedAsset(created);
    e.target.value = '';
  };

  const handleDelete = async (asset) => {
    const res = await deleteMediaAsset(asset.id);
    if (res.blocked) {
      toast.error(res.reason);
      return;
    }
    toast.success('Asset removed from library');
    if (selectedAsset?.id === asset.id) setSelectedAsset(null);
    await loadAssets();
  };

  const content = (
    <div className="flex h-full flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets by name or tag..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pe-3 ps-9 text-xs text-white placeholder:text-zinc-500 focus:border-[#b6f04a] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'image', 'video', 'pdf', 'audio'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize',
                kind === k ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'bg-white/5 text-zinc-300 hover:text-white'
              )}
            >
              {k}
            </button>
          ))}

          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={cn('rounded p-1', viewMode === 'grid' ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400')}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={cn('rounded p-1', viewMode === 'list' ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400')}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-3.5 py-2 text-xs font-bold text-[#0a0c0a] hover:brightness-110">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Preview</span>
            <input
              type="file"
              accept="image/*,video/*,audio/*,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Main Split: Grid + Details */}
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-12">
        <div className="overflow-y-auto lg:col-span-8">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-zinc-400">Loading assets...</div>
          ) : assets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center text-xs text-zinc-400">
              No media assets match your filter.
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {assets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAsset(asset)}
                    onDoubleClick={() => isModal && onSelectAsset?.(asset)}
                    className={cn(
                      'group overflow-hidden rounded-xl border bg-[#101410] text-start transition-all',
                      isSelected
                        ? 'border-[#b6f04a] ring-2 ring-[#b6f04a]/30'
                        : 'border-white/10 hover:border-white/25'
                    )}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/50">
                      {asset.kind === 'image' ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={asset.url} alt={asset.altText || asset.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#b6f04a]">
                          {asset.kind === 'video' ? <Film className="h-8 w-8" /> : asset.kind === 'audio' ? <Music className="h-8 w-8" /> : <FileText className="h-8 w-8" />}
                        </div>
                      )}
                      {isSelected && (
                        <span className="absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#b6f04a] text-[#0a0c0a]">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-white">{asset.title}</p>
                      <p className="truncate font-mono text-[10px] text-zinc-500">{asset.filename}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-white/8 rounded-2xl border border-white/10 bg-[#101410]">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setSelectedAsset(asset)}
                  className={cn(
                    'flex w-full items-center justify-between px-4 py-3 text-start text-xs hover:bg-white/5',
                    selectedAsset?.id === asset.id && 'bg-[#b6f04a]/10'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <ImageIcon className="h-4 w-4 text-[#b6f04a]" />
                    <div>
                      <p className="font-semibold text-white">{asset.title}</p>
                      <p className="font-mono text-[10px] text-zinc-500">{asset.filename}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {Math.round((asset.sizeBytes || 0) / 1024)} KB
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Panel */}
        <div className="rounded-2xl border border-white/10 bg-[#101410] p-4 lg:col-span-4">
          {selectedAsset ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
                {selectedAsset.kind === 'image' ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={selectedAsset.url} alt={selectedAsset.title} className="max-h-48 w-full object-cover" />
                ) : (
                  <div className="flex h-32 items-center justify-center font-mono text-xs uppercase text-[#b6f04a]">
                    {selectedAsset.kind} asset
                  </div>
                )}
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-bold text-white">{selectedAsset.title}</p>
                <p className="font-mono text-[11px] text-zinc-400">{selectedAsset.filename}</p>
                <p className="text-zinc-400">
                  MIME: <span className="font-mono text-zinc-200">{selectedAsset.mimeType}</span>
                </p>
                {selectedAsset.width && (
                  <p className="text-zinc-400">
                    Dimensions: <span className="font-mono text-zinc-200">{selectedAsset.width}×{selectedAsset.height}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {isModal && onSelectAsset && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset(selectedAsset)}
                    className="flex-1 rounded-xl bg-[#b6f04a] py-2 text-xs font-bold text-[#0a0c0a]"
                  >
                    Use Selected Asset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(selectedAsset)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center py-12 text-center text-xs text-zinc-500">
              Select an asset to inspect details or reuse it.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (!isModal) return content;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Media Asset Library"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="flex h-[85vh] w-full max-w-5xl flex-col rounded-3xl border border-white/15 bg-[#0a0c0a] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-base font-bold text-white">Select Media Asset</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1">{content}</div>
      </div>
    </div>
  );
}
