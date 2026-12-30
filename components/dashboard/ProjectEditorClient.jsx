'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Camera,
  ImagePlus,
  Layers,
  Palette,
  Plus,
  RefreshCw,
  Share2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { dashboardClient } from '@/lib/dashboard-api/client';
import {
  dashboardKeys,
  useAdminProject,
  useAdminProjectCategories,
  useCreateProject,
  useDeleteProjectMedia,
  useReorderProjectMedia,
  useUpdateProject,
  useUploadProjectGallery,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import { useDashboardQueryState } from '@/lib/dashboard/navigation/useDashboardQueryState';
import { useDashboardLocale } from './i18n';
import { useNavigationGuard } from './shell/NavigationGuardContext';
import BlockLibraryPanel from './projects/builder/BlockLibraryPanel';
import BuilderCanvas from './projects/builder/BuilderCanvas';
import BuilderInspector from './projects/builder/BuilderInspector';
import BuilderTimelineStrip from './projects/builder/BuilderTimelineStrip';
import BuilderTopBar from './projects/builder/BuilderTopBar';
import {
  addLocaleListItem,
  duplicateBlockAt,
  insertBlockAt,
  moveBlockAt,
  moveBlockMediaReference,
  moveLocaleListItem,
  removeBlockById,
  removeBlockMediaReference,
  removeLocaleListItem,
  updateBlockContent,
  updateBlockEmbedUrl,
  updateBlockLayout,
  updateBlockMediaIds,
  updateLocaleListItem,
} from './projects/builder/blockMutations';
import { isSupportedBlockType } from './projects/builder/blockRegistry';
import {
  buildProjectFormDataPayload,
  buildProjectJsonPayload,
  planProjectSave,
} from './projects/builder/builderSerializer';
import {
  formatValidationError,
  isValidEmbedUrl,
  validateImageFile,
  validateProjectState,
} from './projects/builder/builderValidation';
import {
  analyzeMediaUsage,
  buildReorderedGalleryIds,
  isCoverReplacementBlocked,
  parsePositiveMediaId,
} from './projects/builder/shared/mediaUsageUtils';
import {
  resolveSaveTarget,
  useBuilderState,
} from './projects/builder/useBuilderState';
import ProjectSettingsInspector from './projects/builder/inspectors/ProjectSettingsInspector';
import ProjectThemeInspector from './projects/builder/inspectors/ProjectThemeInspector';
import ProjectMediaManager from './projects/builder/inspectors/ProjectMediaManager';
import ProjectPreviewDialog from './projects/builder/preview/ProjectPreviewDialog';
import ProjectPublicationDialog from './projects/builder/publication/ProjectPublicationDialog';
import ProjectSaveRecoveryNotice from './projects/builder/publication/ProjectSaveRecoveryNotice';
import ProjectValidationSummary from './projects/builder/publication/ProjectValidationSummary';
import {
  BUILDER_QUERY_SCHEMA,
  buildPostCreateProjectUrl,
  resolveBuilderBlockSelection,
} from './projects/builder/shared/builderQueryUtils';
import {
  buildValidationSummary,
  resolvePublicationStatus,
  resolveSaveStatus,
} from './projects/builder/shared/publicationUiUtils';

const TEMPLATE_OPTIONS = [
  { id: 'case_study', label: 'Case Study', desc: 'Narrative chapters & metrics', icon: BookOpen },
  { id: 'photoshoot', label: 'Photoshoot', desc: 'Editorial gallery & frames', icon: Camera },
  { id: 'social_media', label: 'Social Media', desc: 'Campaign reels & kits', icon: Share2 },
  { id: 'branding', label: 'Branding', desc: 'Identity tokens & system', icon: Palette },
];

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function splitTags(str) {
  return String(str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function isDesktopScreen() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}

function ProjectEditorForm({
  projectId,
  isNew,
  initialProject,
  categories,
  liveGallery,
  isFetchingProject = false,
  onRefetchProject,
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isRtl, t } = useDashboardLocale();
  const ws = t.builder.workspace;
  const { registerGuard } = useNavigationGuard();

  const {
    state,
    setState,
    baselineState,
    serverMeta,
    createdProjectId,
    thumbnailFile,
    setThumbnailFile,
    isDirty,
    blocksDirty,
    partialSavePending,
    markSaveStarted,
    markSaveSucceeded,
    markPartialSaveSucceeded,
    markSaveFailed,
  } = useBuilderState(initialProject, { isNew });

  const {
    values: queryValues,
    searchParams: builderSearchParams,
    setParam: setQueryParam,
    setParams: setQueryParams,
    canonicalize: canonicalizeQuery,
  } = useDashboardQueryState(BUILDER_QUERY_SCHEMA);

  const activeTab = queryValues.lang;
  const setActiveTab = (nextLang) =>
    setQueryParam('lang', nextLang, { history: 'replace' });

  const [thumbnailPreview, setThumbnailPreview] = useState(
    initialProject?.thumbnail?.url || null
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [mediaToDelete, setMediaToDelete] = useState(null);
  const [mediaDeleteError, setMediaDeleteError] = useState(null);
  const [publishDialogMode, setPublishDialogMode] = useState(null); // 'publish' | 'unpublish' | null
  const [pendingAction, setPendingAction] = useState(null); // 'draft' | 'changes' | 'publish' | 'unpublish' | 'retry' | null
  const [lastRetryPublishMode, setLastRetryPublishMode] = useState(undefined);
  const [isSavingLocal, setIsSavingLocal] = useState(false);
  const saveLockRef = useRef(false);

  // Phase 6C UI-only workspace state (never touches `state` or `isDirty`)
  const blockResolution = useMemo(
    () =>
      resolveBuilderBlockSelection({
        rawBlockId: queryValues.block,
        explicitTabParam: builderSearchParams?.get('tab') ?? null,
        parsedTab: queryValues.tab,
        blocks: state.blocks,
        isReady: true,
      }),
    [queryValues.block, queryValues.tab, builderSearchParams, state.blocks]
  );

  const selectedBlockId = blockResolution.selectedBlockId;
  const inspectorTab = blockResolution.effectiveTab;
  const setInspectorTab = (nextTab) =>
    setQueryParam('tab', nextTab, { history: 'push' });

  const viewport = queryValues.viewport;
  const setViewport = (nextViewport) =>
    setQueryParam('viewport', nextViewport, { history: 'replace' });

  useEffect(() => {
    canonicalizeQuery({
      keys: ['tab', 'lang', 'viewport'],
      history: 'replace',
    });
  }, [canonicalizeQuery]);

  useEffect(() => {
    if (blockResolution.shouldCleanBlock) {
      setQueryParams(
        {
          block: null,
          ...(inspectorTab === 'project' ? { tab: null } : {}),
        },
        { history: 'replace' }
      );
    } else if (blockResolution.shouldSyncTabToBlock) {
      setQueryParam('tab', 'block', { history: 'replace' });
    }
  }, [
    blockResolution.shouldCleanBlock,
    blockResolution.shouldSyncTabToBlock,
    inspectorTab,
    setQueryParams,
    setQueryParam,
  ]);
  const [desktopLibraryOpen, setDesktopLibraryOpen] = useState(true);
  const [desktopInspectorOpen, setDesktopInspectorOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(null); // 'library' | 'inspector' | null
  const [insertIndex, setInsertIndex] = useState(null);
  const [blockToRemove, setBlockToRemove] = useState(null);
  const [loadedEmbedPreviews, setLoadedEmbedPreviews] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);

  const createProject = useCreateProject();
  const updateProject = useUpdateProject(projectId);
  const uploadGallery = useUploadProjectGallery(projectId);
  const deleteMedia = useDeleteProjectMedia(projectId);
  const reorderMedia = useReorderProjectMedia(projectId);

  const [tagsText, setTagsText] = useState({
    en: Array.isArray(initialProject?.tags?.en) ? initialProject.tags.en.join(', ') : '',
    ar: Array.isArray(initialProject?.tags?.ar) ? initialProject.tags.ar.join(', ') : '',
  });
  const [metricsText, setMetricsText] = useState({
    en: Array.isArray(initialProject?.metrics?.en) ? initialProject.metrics.en.join(', ') : '',
    ar: Array.isArray(initialProject?.metrics?.ar) ? initialProject.metrics.ar.join(', ') : '',
  });

  // Register unsaved-change guard with DashboardShell sidebar & mobile drawer
  useEffect(() => {
    return registerGuard(() => {
      if (!isDirty) return true;
      return window.confirm(t.builder.leaveConfirm);
    });
  }, [registerGuard, isDirty, t.builder.leaveConfirm]);

  // Escape & desktop-resize dismissal for mobile slide-over drawers
  useEffect(() => {
    if (!mobileDrawer) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileDrawer(null);
      }
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleResize = (e) => {
      if (e.matches) setMobileDrawer(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    mq.addEventListener('change', handleResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      mq.removeEventListener('change', handleResize);
    };
  }, [mobileDrawer]);

  const [initialUnsupportedBlockIds] = useState(() => {
    const ids = new Set();
    (initialProject?.blocks || []).forEach((b, idx) => {
      if (!isSupportedBlockType(b?.type)) {
        ids.add(String(b?.id || `blk_loaded_${idx}`));
      }
    });
    return ids;
  });

  const [initialUnresolvedMediaKeys] = useState(() => {
    const keys = new Set();
    const initialMedia = new Set();
    (initialProject?.gallery || []).forEach((m) => initialMedia.add(Number(m.id)));
    if (initialProject?.thumbnail?.id) initialMedia.add(Number(initialProject.thumbnail.id));
    if (initialProject) {
      (initialProject.blocks || []).forEach((b, idx) => {
        const bId = String(b?.id || `blk_loaded_${idx}`);
        (b?.mediaIds || []).forEach((mId) => {
          if (!initialMedia.has(Number(mId))) {
            keys.add(`${bId}:${mId}`);
          }
        });
      });
    }
    return keys;
  });

  const [initialInvalidEmbedKeys] = useState(() => {
    const keys = new Set();
    (initialProject?.blocks || []).forEach((b, idx) => {
      if (b?.embedUrl && !isValidEmbedUrl(b.embedUrl)) {
        const bId = String(b?.id || `blk_loaded_${idx}`);
        keys.add(`${bId}:${String(b.embedUrl).trim()}`);
      }
    });
    return keys;
  });

  useEffect(() => {
    return () => {
      if (thumbnailPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, [thumbnailPreview]);

  const persistedThumbnail = serverMeta?.thumbnail ?? initialProject?.thumbnail ?? null;

  const validMediaIds = useMemo(() => {
    if (isNew) return new Set();
    const ids = new Set();
    (liveGallery || []).forEach((m) => ids.add(Number(m.id)));
    if (persistedThumbnail?.id) ids.add(Number(persistedThumbnail.id));
    return ids;
  }, [isNew, liveGallery, persistedThumbnail]);

  const mediaById = useMemo(() => {
    const map = new Map();
    (liveGallery || []).forEach((m) => map.set(Number(m.id), m));
    if (persistedThumbnail?.id && persistedThumbnail?.url) {
      map.set(Number(persistedThumbnail.id), persistedThumbnail);
    }
    return map;
  }, [liveGallery, persistedThumbnail]);

  const effectiveCategoryId =
    state.project_category_id || (isNew && categories[0] ? String(categories[0].id) : '');

  const normalizedForValidation = useMemo(
    () => ({
      ...state,
      project_category_id: effectiveCategoryId,
      tags: {
        en: splitTags(tagsText.en),
        ar: splitTags(tagsText.ar),
      },
      metrics: {
        en: splitTags(metricsText.en),
        ar: splitTags(metricsText.ar),
      },
    }),
    [state, effectiveCategoryId, tagsText, metricsText]
  );

  const liveValidation = useMemo(
    () =>
      validateProjectState(normalizedForValidation, validMediaIds, {
        initialUnresolvedMediaKeys,
        initialUnsupportedBlockIds,
        initialInvalidEmbedKeys,
      }),
    [normalizedForValidation, validMediaIds, initialUnresolvedMediaKeys, initialUnsupportedBlockIds, initialInvalidEmbedKeys]
  );

  const isMediaBusy =
    uploadGallery.isPending || deleteMedia.isPending || reorderMedia.isPending;
  const blockMutationsDisabled = liveValidation.hasUnsupportedBlocks;

  const selectedBlock = useMemo(
    () => state.blocks.find((b) => b.id === selectedBlockId) || null,
    [state.blocks, selectedBlockId]
  );

  const tabErrors = useMemo(() => {
    const keys = Object.keys(errors || {});
    return {
      block: keys.filter((k) => k.startsWith('blocks.')).length,
      theme: keys.filter((k) => k.startsWith('theme_settings.')).length,
      media: keys.filter((k) => k === 'thumbnail').length,
      project: keys.filter(
        (k) =>
          !k.startsWith('blocks.') &&
          !k.startsWith('theme_settings.') &&
          k !== 'thumbnail'
      ).length,
    };
  }, [errors]);

  // ── Panel Toggle Handlers ───────────────────────────────────────────────────
  const handleToggleLibrary = () => {
    if (isDesktopScreen()) {
      setDesktopLibraryOpen((v) => !v);
    } else {
      setMobileDrawer((cur) => (cur === 'library' ? null : 'library'));
    }
  };

  const handleToggleInspector = () => {
    if (isDesktopScreen()) {
      setDesktopInspectorOpen((v) => !v);
    } else {
      setMobileDrawer((cur) => (cur === 'inspector' ? null : 'inspector'));
    }
  };

  const openLibraryForInsertion = (idx = null) => {
    setInsertIndex(idx);
    if (isDesktopScreen()) {
      setDesktopLibraryOpen(true);
    } else {
      setMobileDrawer('library');
    }
  };

  // ── Block Mutation Helpers (enforcing 60-block cap & unknown-block safety) ──
  const handleAddBlock = (type, atIdx = null) => {
    const targetIdx = atIdx !== null ? atIdx : state.blocks.length;
    const result = insertBlockAt(state.blocks, type, targetIdx, {
      hasUnsupportedBlocks: blockMutationsDisabled,
    });
    if (!result.insertedBlock) return;

    setState((prev) => ({ ...prev, blocks: result.blocks }));
    setInsertIndex(null);
    setQueryParams(
      { tab: 'block', block: result.insertedBlock.id },
      { history: 'replace' }
    );
    if (isDesktopScreen()) {
      setDesktopInspectorOpen(true);
    } else {
      setMobileDrawer(null);
    }
  };

  const handleMoveBlock = (index, delta) => {
    const result = moveBlockAt(state.blocks, index, delta, {
      hasUnsupportedBlocks: blockMutationsDisabled,
    });
    if (!result.moved) return;
    setState((prev) => ({ ...prev, blocks: result.blocks }));
  };

  const handleDuplicateBlock = (index) => {
    const result = duplicateBlockAt(state.blocks, index, {
      hasUnsupportedBlocks: blockMutationsDisabled,
    });
    if (!result.duplicatedBlock) return;
    setState((prev) => ({ ...prev, blocks: result.blocks }));
    setQueryParams(
      { tab: 'block', block: result.duplicatedBlock.id },
      { history: 'replace' }
    );
  };

  const handleConfirmRemoveBlock = () => {
    if (!blockToRemove) return;
    const removedId = blockToRemove.id;
    const result = removeBlockById(state.blocks, removedId, {
      hasUnsupportedBlocks: blockMutationsDisabled,
    });
    if (result.removed) {
      setState((prev) => ({ ...prev, blocks: result.blocks }));
      if (selectedBlockId === removedId) {
        setQueryParams(
          {
            block: null,
            ...(inspectorTab === 'project' ? { tab: null } : {}),
          },
          { history: 'replace' }
        );
      }
    }
    setBlockToRemove(null);
  };

  const handleBlockLayoutChange = (blockId, patch) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: updateBlockLayout(prev.blocks, blockId, patch),
    }));
  };

  const handleBlockContentChange = (blockId, locale, patch) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: updateBlockContent(prev.blocks, blockId, locale, patch),
    }));
  };

  const handleBlockEmbedUrlChange = (blockId, rawUrl) => {
    if (blockMutationsDisabled) return;
    setLoadedEmbedPreviews((prev) => {
      if (!prev[blockId]) return prev;
      const next = { ...prev };
      delete next[blockId];
      return next;
    });
    setState((prev) => ({
      ...prev,
      blocks: updateBlockEmbedUrl(prev.blocks, blockId, rawUrl, {
        hasUnsupportedBlocks: blockMutationsDisabled,
      }),
    }));
  };

  const handleBlockMediaIdsChange = (blockId, mediaIds, maxMedia) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: updateBlockMediaIds(prev.blocks, blockId, mediaIds, maxMedia, {
        validMediaIds,
      }),
    }));
  };

  const handleBlockMoveMedia = (blockId, index, delta) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: moveBlockMediaReference(prev.blocks, blockId, index, delta),
    }));
  };

  const handleBlockRemoveMedia = (blockId, mediaId) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: removeBlockMediaReference(prev.blocks, blockId, mediaId),
    }));
  };

  const handleBlockAddListItem = (blockId, locale, arrayKey, newItem) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: addLocaleListItem(prev.blocks, blockId, locale, arrayKey, newItem, {
        hasUnsupportedBlocks: blockMutationsDisabled,
      }),
    }));
  };

  const handleBlockUpdateListItem = (blockId, locale, arrayKey, index, patch) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: updateLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, patch, {
        hasUnsupportedBlocks: blockMutationsDisabled,
      }),
    }));
  };

  const handleBlockMoveListItem = (blockId, locale, arrayKey, index, delta) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: moveLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, delta, {
        hasUnsupportedBlocks: blockMutationsDisabled,
      }),
    }));
  };

  const handleBlockRemoveListItem = (blockId, locale, arrayKey, index) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: removeLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, {
        hasUnsupportedBlocks: blockMutationsDisabled,
      }),
    }));
  };

  // ── Field & Chapter Helpers ─────────────────────────────────────────────────
  const setLocalized = (field, locale, value) => {
    setState((prev) => ({
      ...prev,
      [field]: { ...prev[field], [locale]: value },
    }));
  };

  const addChapter = () => {
    setState((prev) => ({
      ...prev,
      chapters: [
        ...prev.chapters,
        {
          id: `ch-${Date.now().toString(36)}`,
          order: prev.chapters.length + 1,
          title: { en: '', ar: '' },
          body: { en: '', ar: '' },
          media: [],
        },
      ],
    }));
  };

  const updateChapter = (index, field, locale, value) => {
    setState((prev) => {
      const next = [...prev.chapters];
      next[index] = {
        ...next[index],
        [field]: { ...next[index][field], [locale]: value },
      };
      return { ...prev, chapters: next };
    });
  };

  const moveChapter = (index, delta) => {
    setState((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.chapters.length) return prev;
      const next = [...prev.chapters];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, chapters: next };
    });
  };

  const removeChapter = (index) => {
    setState((prev) => ({
      ...prev,
      chapters: prev.chapters.filter((_, i) => i !== index),
    }));
  };

  // ── Media Handlers ──────────────────────────────────────────────────────────
  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      isCoverReplacementBlocked({
        persistedThumbnail,
        blocks: state.blocks,
        chapters: state.chapters,
        persistedBlocks: baselineState.blocks,
        persistedChapters: baselineState.chapters,
      })
    ) {
      toast.error(t.builder.media.coverReferencedWarning);
      e.target.value = '';
      return;
    }
    const check = validateImageFile(file);
    if (!check.valid) {
      toast.error(
        check.code === 'FILE_TOO_LARGE'
          ? t.builder.imageTooLarge
          : t.builder.imageInvalidMime
      );
      e.target.value = '';
      return;
    }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleUploadGalleryFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || isNew || partialSavePending || isSavingLocal || isMediaBusy) {
      return;
    }

    const validFiles = [];
    for (const file of files) {
      const check = validateImageFile(file);
      if (!check.valid) {
        const reason =
          check.code === 'FILE_TOO_LARGE'
            ? t.builder.imageTooLarge
            : t.builder.imageInvalidMime;
        toast.error(`${file.name}: ${reason}`);
        continue;
      }
      validFiles.push(file);
    }

    if (!validFiles.length) return;

    const totalBytes = validFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    if (validFiles.length <= 20 && totalBytes <= 12 * 1024 * 1024) {
      try {
        await uploadGallery.mutateAsync(validFiles);
        toast.success(t.builder.media.uploadSuccess);
      } catch (err) {
        toast.error(err?.message || t.builder.media.uploadFailed);
      }
      return;
    }

    let succeeded = 0;
    let failed = 0;
    for (const file of validFiles) {
      try {
        await uploadGallery.mutateAsync([file]);
        succeeded += 1;
      } catch {
        failed += 1;
      }
    }
    if (succeeded > 0 && failed === 0) {
      toast.success(t.builder.media.uploadSuccess);
    } else if (succeeded > 0 && failed > 0) {
      toast.error(t.builder.media.uploadPartial);
    } else {
      toast.error(t.builder.media.uploadFailed);
    }
  };

  const handleDeleteGalleryImage = (img) => {
    setMediaDeleteError(null);
    const usage = analyzeMediaUsage(img, {
      blocks: state.blocks,
      chapters: state.chapters,
      thumbnail: persistedThumbnail,
      persistedBlocks: baselineState.blocks,
      persistedChapters: baselineState.chapters,
      persistedThumbnail,
    });
    setMediaToDelete({
      id: img.id,
      url: img.url,
      referencingBlocks: usage.referencingBlocks,
      referencingChapters: usage.referencingChapters,
      canDeleteSafely: usage.canDeleteSafely,
    });
  };

  const confirmDeleteGalleryImage = async () => {
    if (!mediaToDelete || deleteMedia.isPending || isSavingLocal) return;

    const currentItem = (liveGallery || []).find(
      (g) => parsePositiveMediaId(g.id) === parsePositiveMediaId(mediaToDelete.id)
    );
    if (!currentItem) {
      setMediaDeleteError(t.builder.media.staleDeleteError);
      return;
    }

    const latestUsage = analyzeMediaUsage(currentItem, {
      blocks: state.blocks,
      chapters: state.chapters,
      thumbnail: persistedThumbnail,
      persistedBlocks: baselineState.blocks,
      persistedChapters: baselineState.chapters,
      persistedThumbnail,
    });

    if (!latestUsage.canDeleteSafely) {
      setMediaDeleteError(t.builder.media.deleteProtectedError);
      return;
    }

    setMediaDeleteError(null);
    try {
      await deleteMedia.mutateAsync(currentItem.id);
      toast.success(t.builder.media.deleteSuccess);
      setMediaToDelete(null);
    } catch (err) {
      const msg = err?.message || t.builder.media.deleteFailed;
      setMediaDeleteError(msg);
      toast.error(msg);
    }
  };

  const handleBackNavigation = (e) => {
    if (
      e &&
      (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === 'number' && e.button !== 0))
    ) {
      return;
    }
    if (!isDirty) return;
    if (!window.confirm(t.builder.leaveConfirm)) {
      e.preventDefault();
    }
  };

  // ── Save & Publication Handler ──────────────────────────────────────────────
  const handleJumpToValidationTarget = (target) => {
    if (!target) return;
    const nextTab = target.tab || 'project';
    const hasTargetBlock =
      target.blockId &&
      state.blocks.some((b) => String(b.id) === String(target.blockId));

    if (hasTargetBlock) {
      setQueryParams({ tab: nextTab, block: target.blockId }, { history: 'replace' });
    } else {
      setQueryParam('tab', nextTab, { history: 'replace' });
    }

    if (isDesktopScreen()) {
      setDesktopInspectorOpen(true);
    } else {
      setMobileDrawer('inspector');
    }
    if (hasTargetBlock) {
      requestAnimationFrame(() => {
        document
          .getElementById(`builder-block-${target.blockId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const handleSave = async (overridePublished = undefined, actionKind = null) => {
    if (saveLockRef.current) return;
    if (isMediaBusy) {
      toast.error(t.builder.mediaOperationConflict);
      return;
    }

    setErrors({});
    setFormError(null);

    const validation = validateProjectState(normalizedForValidation, validMediaIds, {
      initialUnresolvedMediaKeys,
      initialUnsupportedBlockIds,
      initialInvalidEmbedKeys,
    });

    if (!validation.valid) {
      const localizedErrors = Object.fromEntries(
        Object.entries(validation.errors).map(([k, code]) => [
          k,
          [formatValidationError(code, t)],
        ])
      );
      setErrors(localizedErrors);
      const summary = buildValidationSummary(localizedErrors, state.blocks);
      handleJumpToValidationTarget(summary.firstTarget || { tab: 'project' });
      const msg = t.builder.publication.toasts.reviewErrors;
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const saveTarget = resolveSaveTarget({
      isNew,
      projectId,
      createdProjectId,
    });
    const effectiveIsNew = saveTarget.isEffectiveNew;
    const targetProjectId = saveTarget.targetProjectId ?? projectId;
    const savePlan = planProjectSave({
      isNew: effectiveIsNew,
      state: normalizedForValidation,
      baselineState,
      thumbnailFile,
      hasUnsupportedBlocks: validation.hasUnsupportedBlocks,
      blocksDirty,
    });

    const resolvedAction =
      actionKind ||
      (overridePublished === true && !baselineState.is_published
        ? 'publish'
        : overridePublished === false && baselineState.is_published
          ? 'unpublish'
          : effectiveIsNew
            ? 'draft'
            : 'changes');

    const wasPartialRetry = partialSavePending;
    setLastRetryPublishMode(overridePublished);
    saveLockRef.current = true;
    setIsSavingLocal(true);
    setPendingAction(resolvedAction);
    markSaveStarted(overridePublished);

    const successToastFor = () => {
      if (wasPartialRetry) return t.builder.publication.toasts.recovered;
      if (resolvedAction === 'publish') return t.builder.publication.toasts.published;
      if (resolvedAction === 'unpublish') return t.builder.publication.toasts.unpublished;
      if (effectiveIsNew) return t.builder.publication.toasts.created;
      return t.builder.publication.toasts.saved;
    };

    try {
      if (savePlan.strategy === 'single_json') {
        const jsonPayload = buildProjectJsonPayload(normalizedForValidation, {
          overridePublished,
          includeBlocks: savePlan.includeBlocks,
        });

        const res = effectiveIsNew
          ? await createProject.mutateAsync(jsonPayload)
          : targetProjectId !== projectId
            ? await dashboardClient.put(`/admin/projects/${targetProjectId}`, jsonPayload)
            : await updateProject.mutateAsync(jsonPayload);

        markSaveSucceeded(res?.data || null, { overridePublished });
        setLastRetryPublishMode(undefined);
        if (effectiveIsNew) {
          toast.success(successToastFor());
          const createdId = res?.data?.id;
          router.replace(
            buildPostCreateProjectUrl(
              createdId,
              typeof window !== 'undefined' ? window.location.search : '',
              normalizedForValidation.blocks
            )
          );
        } else {
          if (targetProjectId !== projectId) {
            queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
            queryClient.invalidateQueries({ queryKey: dashboardKeys.project(targetProjectId) });
          }
          toast.success(successToastFor());
        }
      } else if (savePlan.strategy === 'create_json_then_thumbnail') {
        const jsonPayload = buildProjectJsonPayload(normalizedForValidation, {
          overridePublished: false,
          includeBlocks: savePlan.includeBlocks,
        });
        const createRes = await createProject.mutateAsync(jsonPayload);
        const newId = createRes?.data?.id;

        if (!newId) {
          throw new Error('Project creation did not return an ID.');
        }

        try {
          const fd = buildProjectFormDataPayload(normalizedForValidation, thumbnailFile, {
            overridePublished: false,
          });
          fd.append('_method', 'PUT');
          const thumbRes = await dashboardClient.post(`/admin/projects/${newId}`, fd);
          queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
          queryClient.invalidateQueries({ queryKey: dashboardKeys.project(newId) });
          markSaveSucceeded(thumbRes?.data || createRes?.data, { overridePublished: false });
          setLastRetryPublishMode(undefined);
          toast.success(successToastFor());
          router.replace(
            buildPostCreateProjectUrl(
              newId,
              typeof window !== 'undefined' ? window.location.search : '',
              normalizedForValidation.blocks
            )
          );
        } catch (thumbErr) {
          markPartialSaveSucceeded({
            persistedProject: createRes?.data,
            clearThumbnail: false,
            newProjectId: newId,
          });
          const msg = thumbErr?.message || t.builder.partialSaveWarning;
          setFormError(msg);
          toast.error(msg);
        }
      } else if (savePlan.strategy === 'single_multipart') {
        const fd = buildProjectFormDataPayload(normalizedForValidation, thumbnailFile, {
          overridePublished,
        });
        let res;
        if (targetProjectId !== projectId) {
          fd.append('_method', 'PUT');
          res = await dashboardClient.post(`/admin/projects/${targetProjectId}`, fd);
          queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
          queryClient.invalidateQueries({ queryKey: dashboardKeys.project(targetProjectId) });
        } else {
          res = await updateProject.mutateAsync(fd);
        }
        markSaveSucceeded(res?.data || null, { overridePublished });
        setLastRetryPublishMode(undefined);
        toast.success(successToastFor());
      } else if (savePlan.strategy === 'multipart_thumbnail_then_json') {
        const fd = buildProjectFormDataPayload(normalizedForValidation, thumbnailFile, {
          overridePublished: baselineState.is_published,
        });
        let step1Res;
        if (targetProjectId !== projectId) {
          fd.append('_method', 'PUT');
          step1Res = await dashboardClient.post(`/admin/projects/${targetProjectId}`, fd);
        } else {
          step1Res = await updateProject.mutateAsync(fd);
        }

        try {
          const jsonPayload = buildProjectJsonPayload(normalizedForValidation, {
            overridePublished,
            includeBlocks: savePlan.includeBlocks,
          });
          const step2Res =
            targetProjectId !== projectId
              ? await dashboardClient.put(`/admin/projects/${targetProjectId}`, jsonPayload)
              : await updateProject.mutateAsync(jsonPayload);

          markSaveSucceeded(step2Res?.data || null, { overridePublished });
          setLastRetryPublishMode(undefined);
          toast.success(successToastFor());
        } catch (step2Err) {
          markPartialSaveSucceeded({
            persistedProject: step1Res?.data || null,
            clearThumbnail: true,
          });
          const msg = step2Err?.message || t.builder.partialSaveWarning;
          setFormError(msg);
          if (step2Err?.errors) {
            setErrors(step2Err.errors);
          }
          toast.error(msg);
        }
      }
    } catch (err) {
      markSaveFailed();
      const msg = err?.message || t.builder.publication.toasts.reviewErrors;
      setFormError(msg);
      if (err?.errors) {
        setErrors(err.errors);
      }
      toast.error(msg);
    } finally {
      saveLockRef.current = false;
      setIsSavingLocal(false);
      setPendingAction(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSave(isNew && !createdProjectId ? false : undefined);
  };

  const isSaving =
    isSavingLocal || createProject.isPending || updateProject.isPending;
  const fieldErr = (key) => errors?.[key]?.[0] || null;

  const hasUnsupportedWarning = liveValidation.warnings.some(
    (w) => w.code === 'UNSUPPORTED_BLOCK_TYPE'
  );
  const hasUnresolvedMediaWarning = liveValidation.warnings.some(
    (w) => w.code === 'UNRESOLVED_MEDIA_REFERENCES'
  );

  const validationSummary = useMemo(
    () => buildValidationSummary(errors, state.blocks),
    [errors, state.blocks]
  );

  const publicationStatus = resolvePublicationStatus({
    isNew,
    createdProjectId,
    baselineIsPublished: baselineState.is_published,
  });

  const saveStatus = resolveSaveStatus({
    isNew,
    createdProjectId,
    isSaving,
    pendingAction,
    partialSavePending,
    hasValidationError: validationSummary.total > 0,
    hasError: Boolean(formError),
    isDirty,
  });

  // ── Inspector Slots (Single Instance, Preserving All Existing Controls) ─────
  const projectSlot = (
    <ProjectSettingsInspector
      state={state}
      setState={setState}
      setLocalized={setLocalized}
      tagsText={tagsText}
      setTagsText={setTagsText}
      metricsText={metricsText}
      setMetricsText={setMetricsText}
      categories={categories}
      effectiveCategoryId={effectiveCategoryId}
      activeTab={activeTab}
      isNew={isNew}
      createdProjectId={createdProjectId}
      errors={errors}
      onAddChapter={addChapter}
      onMoveChapter={moveChapter}
      onRemoveChapter={removeChapter}
      onUpdateChapter={updateChapter}
      isRtl={isRtl}
      t={t}
    />
  );


  const themeSlot = (
    <ProjectThemeInspector
      themeSettings={state.theme_settings}
      onChangeTheme={(nextTheme) =>
        setState((prev) => ({ ...prev, theme_settings: nextTheme }))
      }
      projectTitle={state.title?.[activeTab] || state.title?.en || ''}
      coverUrl={thumbnailPreview || persistedThumbnail?.url || null}
      errors={errors}
      isRtl={isRtl}
      t={t}
    />
  );

  const mediaSlot = (
    <ProjectMediaManager
      isNew={isNew && !createdProjectId}
      partialSavePending={partialSavePending}
      gallery={liveGallery || []}
      blocks={state.blocks}
      chapters={state.chapters}
      persistedBlocks={baselineState.blocks}
      persistedChapters={baselineState.chapters}
      thumbnail={persistedThumbnail}
      persistedThumbnail={persistedThumbnail}
      thumbnailPreview={thumbnailPreview}
      thumbnailFile={thumbnailFile}
      thumbnailError={fieldErr('thumbnail')}
      isFetchingGallery={isFetchingProject}
      onRetryGallery={onRefetchProject}
      isSaving={isSaving}
      isUploading={uploadGallery.isPending}
      isMediaBusy={isMediaBusy}
      onSelectThumbnailFile={handleThumbnailChange}
      onClearPendingThumbnail={() => {
        setThumbnailFile(null);
        setThumbnailPreview(persistedThumbnail?.url || null);
      }}
      onUploadGalleryFiles={handleUploadGalleryFiles}
      onReorderGalleryItem={async (itemId, delta, isFiltered = false) => {
        if (isSaving || isMediaBusy) return;
        const nextIds = buildReorderedGalleryIds(liveGallery, itemId, delta, {
          isFiltered,
        });
        if (!nextIds) return;
        try {
          await reorderMedia.mutateAsync(nextIds);
          toast.success(t.builder.media.reorderSuccess);
        } catch (err) {
          toast.error(err?.message || t.builder.media.reorderFailed);
        }
      }}
      onRequestDeleteMedia={(item) => handleDeleteGalleryImage(item)}
      isRtl={isRtl}
      t={t}
    />
  );


  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 lg:min-h-0 lg:flex-1 lg:overflow-hidden"
    >
      {/* Warnings & Errors Banner */}
      {(partialSavePending ||
        hasUnsupportedWarning ||
        hasUnresolvedMediaWarning ||
        formError ||
        validationSummary.total > 0) && (
        <div className="shrink-0 space-y-2">
          <ProjectSaveRecoveryNotice
            visible={partialSavePending}
            createdProjectId={createdProjectId}
            retryWillPublish={lastRetryPublishMode === true}
            isPending={isSaving && pendingAction === 'retry'}
            disabled={isSaving || isMediaBusy}
            onRetry={() => {
              if (lastRetryPublishMode === true) {
                setPublishDialogMode('publish');
                return;
              }
              handleSave(
                typeof lastRetryPublishMode === 'boolean'
                  ? lastRetryPublishMode
                  : baselineState.is_published,
                'retry'
              );
            }}
            t={t}
          />
          {hasUnsupportedWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{t.builder.unsupportedBlockWarning}</span>
            </div>
          )}
          {hasUnresolvedMediaWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{t.builder.unresolvedMediaWarning}</span>
            </div>
          )}
          <ProjectValidationSummary
            summary={validationSummary}
            formError={formError}
            onJumpToTarget={handleJumpToValidationTarget}
            isRtl={isRtl}
            t={t}
          />
        </div>
      )}

      {/* Mobile/Tablet Drawer Backdrop */}
      {mobileDrawer && (
        <div
          aria-hidden="true"
          onClick={() => setMobileDrawer(null)}
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* 4-Zone Visual Builder Workspace */}
      <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        <BuilderTopBar
          title={
            isNew && !createdProjectId
              ? state.title[activeTab] || ws.untitledProject
              : state.title[activeTab] || `Edit: ${createdProjectId || projectId}`
          }
          isNew={isNew && !createdProjectId}
          isPublished={Boolean(baselineState.is_published)}
          publicationStatus={publicationStatus}
          saveStatus={saveStatus}
          isSaving={isSaving || isMediaBusy}
          editingLang={activeTab}
          onEditingLangChange={setActiveTab}
          viewport={viewport}
          onViewportChange={setViewport}
          libraryOpen={desktopLibraryOpen || mobileDrawer === 'library'}
          inspectorOpen={desktopInspectorOpen || mobileDrawer === 'inspector'}
          onToggleLibrary={handleToggleLibrary}
          onToggleInspector={handleToggleInspector}
          onPreviewClick={() => setPreviewOpen(true)}
          onBackClick={handleBackNavigation}
          onSaveDraft={() => handleSave(false, 'draft')}
          onOpenPublish={() => setPublishDialogMode('publish')}
          onSaveChanges={() => handleSave(true, 'changes')}
          onOpenUnpublish={() => setPublishDialogMode('unpublish')}
        />

        <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:overflow-hidden">
          {/* Single BlockLibraryPanel instance: desktop rail OR mobile/tablet slide-over */}
          <div
            role={mobileDrawer === 'library' ? 'dialog' : undefined}
            aria-modal={mobileDrawer === 'library' ? 'true' : undefined}
            aria-label={mobileDrawer === 'library' ? ws.libraryTitle : undefined}
            className={
              mobileDrawer === 'library'
                ? 'fixed inset-y-0 start-0 z-40 w-[min(88vw,320px)] bg-[var(--studio-bg)] p-3 shadow-2xl lg:static lg:z-auto lg:h-full lg:min-h-0 lg:w-64 lg:shrink-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:w-72'
                : desktopLibraryOpen
                  ? 'hidden lg:block lg:h-full lg:min-h-0 lg:w-64 lg:shrink-0 xl:w-72'
                  : 'hidden'
            }
          >
            <BlockLibraryPanel
              blocksCount={state.blocks.length}
              blockMutationsDisabled={blockMutationsDisabled}
              insertIndex={insertIndex}
              onClearInsertIndex={() => setInsertIndex(null)}
              onAddBlock={handleAddBlock}
              onClose={() => {
                setMobileDrawer(null);
                if (isDesktopScreen()) setDesktopLibraryOpen(false);
              }}
            />
          </div>

          <BuilderCanvas
            blocks={state.blocks}
            selectedBlockId={selectedBlockId}
            viewport={viewport}
            editingLang={activeTab}
            mediaById={mediaById}
            projectTheme={state.theme_settings}
            loadedEmbedPreviews={loadedEmbedPreviews}
            onLoadEmbedPreview={(blockId, previewUrl) =>
              setLoadedEmbedPreviews((prev) => ({ ...prev, [blockId]: previewUrl }))
            }
            onUnloadEmbedPreview={(blockId) =>
              setLoadedEmbedPreviews((prev) => {
                if (!prev[blockId]) return prev;
                const next = { ...prev };
                delete next[blockId];
                return next;
              })
            }
            blockMutationsDisabled={blockMutationsDisabled}
            onSelectBlock={(id) => {
              setQueryParams({ tab: 'block', block: id }, { history: 'push' });
              if (isDesktopScreen()) {
                setDesktopInspectorOpen(true);
              }
            }}
            onMoveBlock={handleMoveBlock}
            onDuplicateBlock={handleDuplicateBlock}
            onRequestRemoveBlock={(block) => setBlockToRemove(block)}
            onQuickAddBlock={handleAddBlock}
            onInsertAtIndex={(idx) => openLibraryForInsertion(idx)}
          />

          {/* Single BuilderInspector instance: desktop rail OR mobile/tablet slide-over */}
          <div
            role={mobileDrawer === 'inspector' ? 'dialog' : undefined}
            aria-modal={mobileDrawer === 'inspector' ? 'true' : undefined}
            aria-label={mobileDrawer === 'inspector' ? ws.inspectorTitle : undefined}
            className={
              mobileDrawer === 'inspector'
                ? 'fixed inset-y-0 end-0 z-40 w-[min(92vw,380px)] bg-[var(--studio-bg)] p-3 shadow-2xl lg:static lg:z-auto lg:h-full lg:min-h-0 lg:w-80 lg:shrink-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:w-96'
                : desktopInspectorOpen
                  ? 'hidden lg:block lg:h-full lg:min-h-0 lg:w-80 lg:shrink-0 xl:w-96'
                  : 'hidden'
            }
          >
            <BuilderInspector
              activeTab={inspectorTab}
              onTabChange={setInspectorTab}
              selectedBlock={selectedBlock}
              editingLang={activeTab}
              gallery={liveGallery}
              mediaById={mediaById}
              isNew={isNew && !createdProjectId}
              blockMutationsDisabled={blockMutationsDisabled}
              onBlockContentChange={handleBlockContentChange}
              onBlockLayoutChange={handleBlockLayoutChange}
              onBlockMediaIdsChange={handleBlockMediaIdsChange}
              onBlockMoveMedia={handleBlockMoveMedia}
              onBlockRemoveMedia={handleBlockRemoveMedia}
              onBlockAddListItem={handleBlockAddListItem}
              onBlockUpdateListItem={handleBlockUpdateListItem}
              onBlockMoveListItem={handleBlockMoveListItem}
              onBlockRemoveListItem={handleBlockRemoveListItem}
              onBlockEmbedUrlChange={handleBlockEmbedUrlChange}
              tabErrors={tabErrors}
              projectSlot={projectSlot}
              themeSlot={themeSlot}
              mediaSlot={mediaSlot}
              onClose={() => {
                setMobileDrawer(null);
                if (isDesktopScreen()) setDesktopInspectorOpen(false);
              }}
            />
          </div>
        </div>

        <BuilderTimelineStrip
          blocks={state.blocks}
          selectedBlockId={selectedBlockId}
          blockMutationsDisabled={blockMutationsDisabled}
          onSelectBlock={(id) => {
            setQueryParams({ tab: 'block', block: id }, { history: 'push' });
            if (isDesktopScreen()) {
              setDesktopInspectorOpen(true);
            }
          }}
          onAddClick={() => openLibraryForInsertion(null)}
        />
      </div>

      {/* Block Removal Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(blockToRemove)}
        entityType="Block"
        itemName={blockToRemove ? `${blockToRemove.type} (${blockToRemove.id})` : ''}
        warningNote="Removing this block updates your local draft until you save."
        onClose={() => setBlockToRemove(null)}
        onConfirm={handleConfirmRemoveBlock}
      />

      {/* Gallery Media Deletion Modal (blocks deletion if referenced) */}
      <ConfirmDeleteModal
        open={Boolean(mediaToDelete)}
        entityType="Gallery Image"
        itemName={mediaToDelete ? `Media #${mediaToDelete.id}` : ''}
        warningNote={
          mediaToDelete &&
            (mediaToDelete.referencingBlocks.length > 0 ||
              mediaToDelete.referencingChapters.length > 0)
            ? `${t.builder.mediaInUseWarning} ${mediaToDelete.referencingBlocks.length > 0
              ? `Blocks [${mediaToDelete.referencingBlocks.map((b) => b.id).join(', ')}]`
              : ''
            } ${mediaToDelete.referencingChapters.length > 0
              ? `Chapters [${mediaToDelete.referencingChapters.map((c) => c.id).join(', ')}]`
              : ''
            }`
            : 'This image will be permanently deleted from storage after confirmation.'
        }
        isPending={deleteMedia.isPending}
        error={mediaDeleteError}
        onClose={() => {
          setMediaToDelete(null);
          setMediaDeleteError(null);
        }}
        onConfirm={confirmDeleteGalleryImage}
      />

      <ProjectPublicationDialog
        open={Boolean(publishDialogMode)}
        mode={publishDialogMode || 'publish'}
        projectTitle={state.title?.[activeTab] || state.title?.en || ''}
        hasUnsavedChanges={isDirty}
        isPending={isSaving}
        isRtl={isRtl}
        onClose={() => {
          if (!isSaving) setPublishDialogMode(null);
        }}
        onConfirm={async () => {
          const targetMode = publishDialogMode;
          setPublishDialogMode(null);
          await handleSave(targetMode === 'publish', targetMode);
        }}
        t={t}
      />

      {previewOpen && (
        <ProjectPreviewDialog
          open={previewOpen}
          isNew={isNew && !createdProjectId}
          state={state}
          bilingualTags={normalizedForValidation.tags}
          bilingualMetrics={normalizedForValidation.metrics}
          coverUrl={thumbnailPreview || persistedThumbnail?.url || null}
          mediaById={mediaById}
          isDirty={isDirty}
          initialLang={activeTab}
          initialViewport={viewport}
          isRtl={isRtl}
          onClose={() => setPreviewOpen(false)}
          t={t}
        />
      )}
    </form>
  );
}

export default function ProjectEditorClient({ projectId = 'new' }) {
  const isNew = projectId === 'new';
  const { t } = useDashboardLocale();

  const [sessionNonce, setSessionNonce] = useState(0);
  const wasCleanedUpRef = useRef(false);

  useEffect(() => {
    if (wasCleanedUpRef.current) {
      wasCleanedUpRef.current = false;
      setSessionNonce((n) => n + 1);
    }
    return () => {
      wasCleanedUpRef.current = true;
    };
  }, [projectId]);

  const {
    data: projectRes,
    isLoading: loadingProject,
    isFetching: isFetchingProject,
    isError: projectLoadError,
    error: projectErrObj,
    refetch: refetchProject,
  } = useAdminProject(projectId, !isNew);
  const { data: categoriesRes } = useAdminProjectCategories();

  const categories = categoriesRes?.data || [];
  const project = projectRes?.data || null;

  if (!isNew && loadingProject) {
    return (
      <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]" />
    );
  }

  if (!isNew && (projectLoadError || !project)) {
    return (
      <div className="studio-card rounded-2xl border border-rose-500/30 p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-400" />
        <h2 className="mt-3 text-base font-bold text-white">
          {t.builder.loadErrorTitle}
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {projectErrObj?.message || t.builder.loadErrorMessage}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link
            href="/dashboard/projects"
            className="rounded-xl border border-white/12 bg-[#0a0b09] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-white/30"
          >
            Back to Projects
          </Link>
          <button
            type="button"
            onClick={() => refetchProject()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.builder.retry}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <ProjectEditorForm
      key={`${projectId}-${sessionNonce}`}
      projectId={projectId}
      isNew={isNew}
      initialProject={isNew ? null : project}
      categories={categories}
      liveGallery={project?.gallery || []}
      isFetchingProject={isFetchingProject}
      onRefetchProject={refetchProject}
    />
  );
}
