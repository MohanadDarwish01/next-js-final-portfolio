import { createBlockId } from '@/features/projects/schemas/project.contracts';
import { cloneData, getMockStore, simulateLatency } from '@/features/projects/services/mockStore';

/**
 * Fetch media assets with search and kind filtering.
 * Future API: GET /api/v1/media
 */
export async function getMediaAssets({ search = '', kind = 'all' } = {}) {
  await simulateLatency(40);
  const store = getMockStore();

  const items = store.mediaAssets.filter((asset) => {
    if (kind !== 'all' && asset.kind !== kind) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchTitle = asset.title.toLowerCase().includes(q);
      const matchFile = asset.filename.toLowerCase().includes(q);
      const matchTags = (asset.tags || []).some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchFile && !matchTags) return false;
    }
    return true;
  });

  return {
    items: cloneData(items),
    total: items.length,
  };
}

export async function getMediaAssetById(id) {
  await simulateLatency(20);
  const asset = getMockStore().mediaAssets.find((a) => a.id === id);
  return asset ? cloneData(asset) : null;
}

/**
 * Register a new local preview media asset (uses browser Object URL in UI).
 * Future API: POST /api/v1/media
 */
export async function createMediaAsset(payload) {
  await simulateLatency(60);
  const store = getMockStore();

  const newAsset = {
    id: createBlockId('asset'),
    filename: payload.filename || 'untitled-asset',
    title: payload.title || payload.filename || 'Untitled Asset',
    url: payload.url,
    posterUrl: payload.posterUrl || null,
    mimeType: payload.mimeType || 'image/png',
    kind: payload.kind || 'image',
    sizeBytes: payload.sizeBytes || 0,
    width: payload.width || null,
    height: payload.height || null,
    altText: payload.altText || payload.title || '',
    tags: payload.tags || [],
    isLocalPreview: Boolean(payload.isLocalPreview),
    createdAt: new Date().toISOString(),
  };

  store.mediaAssets.unshift(newAsset);
  return cloneData(newAsset);
}

export async function updateMediaAsset(id, updates) {
  await simulateLatency(40);
  const store = getMockStore();
  const idx = store.mediaAssets.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error('Asset not found');

  store.mediaAssets[idx] = { ...store.mediaAssets[idx], ...updates };
  return cloneData(store.mediaAssets[idx]);
}

/**
 * Safe delete: prevents deleting an asset still referenced by a published project
 * unless force = true.
 * Future API: DELETE /api/v1/media/:id
 */
export async function deleteMediaAsset(id, { force = false } = {}) {
  await simulateLatency(50);
  const store = getMockStore();
  const idx = store.mediaAssets.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error('Asset not found');

  const asset = store.mediaAssets[idx];

  if (!force) {
    const referencedBy = store.projects.filter(
      (p) => p.status === 'published' && p.coverImage === asset.url
    );
    if (referencedBy.length > 0) {
      return {
        deleted: false,
        blocked: true,
        reason: `Asset is used as cover by ${referencedBy.length} published project(s).`,
      };
    }
  }

  store.mediaAssets.splice(idx, 1);
  return { deleted: true, id };
}
