'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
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
import MobileBottomNav from './projects/builder/MobileBottomNav';
import {
  addLocaleListItem,
  duplicateBlockAt,
  insertBlockAt,
  isBlockEmpty,
  moveBlockAt,
  moveBlockMediaReference,
  moveLocaleListItem,
  removeBlockById,
  removeBlockMediaReference,
  removeLocaleListItem,
  reorderBlockToIndex,
  updateBlockContent,
  updateBlockEmbedUrl,
  updateBlockLayout,
  updateBlockMediaIds,
  updateLocaleListItem,
} from './projects/builder/blockMutations';
import {
  BUILDER_LIMITS,
  getBlockDefinition,
  isSupportedBlockType,
} from './projects/builder/blockRegistry';
import { useBuilderShortcuts } from './projects/builder/useBuilderShortcuts';
import ShortcutsModal from './projects/builder/ShortcutsModal';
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
  buildMediaUsageMap,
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
import ProjectMediaPicker from './projects/builder/shared/ProjectMediaPicker';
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
  const [mobileTab, setMobileTab] = useState('canvas'); // 'blocks' | 'canvas' | 'inspector' | 'media'
  const [insertIndex, setInsertIndex] = useState(null);
  const [blockToRemove, setBlockToRemove] = useState(null);
  const [loadedEmbedPreviews, setLoadedEmbedPreviews] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploadingBlockId, setUploadingBlockId] = useState(null);
  const [uploadedMediaCache, setUploadedMediaCache] = useState([]);
  const [pickerBlockId, setPickerBlockId] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const pastBlocksRef = useRef([]);
  const futureBlocksRef = useRef([]);
  const lastBlocksRef = useRef(state.blocks);
  const isApplyingHistoryRef = useRef(false);

  useEffect(() => {
    if (isApplyingHistoryRef.current) {
      isApplyingHistoryRef.current = false;
      lastBlocksRef.current = state.blocks;
      return;
    }
    if (state.blocks !== lastBlocksRef.current) {
      pastBlocksRef.current = [
        ...pastBlocksRef.current.slice(-29),
        lastBlocksRef.current,
      ];
      futureBlocksRef.current = [];
      lastBlocksRef.current = state.blocks;
    }
  }, [state.blocks]);

  const handleUndoBlocks = () => {
    if (blockMutationsDisabled || pastBlocksRef.current.length === 0) return;
    const prevBlocks = pastBlocksRef.current[pastBlocksRef.current.length - 1];
    pastBlocksRef.current = pastBlocksRef.current.slice(0, -1);
    futureBlocksRef.current = [...futureBlocksRef.current.slice(-29), state.blocks];
    isApplyingHistoryRef.current = true;
    setState((prev) => ({ ...prev, blocks: prevBlocks }));
  };

  const handleRedoBlocks = () => {
    if (blockMutationsDisabled || futureBlocksRef.current.length === 0) return;
    const nextBlocks = futureBlocksRef.current[futureBlocksRef.current.length - 1];
    futureBlocksRef.current = futureBlocksRef.current.slice(0, -1);
    pastBlocksRef.current = [...pastBlocksRef.current.slice(-29), state.blocks];
    isApplyingHistoryRef.current = true;
    setState((prev) => ({ ...prev, blocks: nextBlocks }));
  };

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
    uploadedMediaCache.forEach((m) => ids.add(Number(m.id)));
    (liveGallery || []).forEach((m) => ids.add(Number(m.id)));
    if (persistedThumbnail?.id) ids.add(Number(persistedThumbnail.id));
    return ids;
  }, [isNew, uploadedMediaCache, liveGallery, persistedThumbnail]);

  const mediaById = useMemo(() => {
    const map = new Map();
    uploadedMediaCache.forEach((m) => {
      if (m?.id && m?.url) map.set(Number(m.id), m);
    });
    (liveGallery || []).forEach((m) => map.set(Number(m.id), m));
    if (persistedThumbnail?.id && persistedThumbnail?.url) {
      map.set(Number(persistedThumbnail.id), persistedThumbnail);
    }
    return map;
  }, [uploadedMediaCache, liveGallery, persistedThumbnail]);

  const pickerGallery = useMemo(() => {
    const byId = new Map();
    uploadedMediaCache.forEach((m) => {
      if (m?.id && m?.url) byId.set(Number(m.id), m);
    });
    (liveGallery || []).forEach((m) => {
      if (m?.id) byId.set(Number(m.id), m);
    });
    return Array.from(byId.values());
  }, [uploadedMediaCache, liveGallery]);

  const pickerBlock = useMemo(
    () =>
      pickerBlockId
        ? state.blocks.find((b) => String(b.id) === String(pickerBlockId)) || null
        : null,
    [pickerBlockId, state.blocks]
  );

  const pickerUsedIds = useMemo(() => {
    const usageMap = buildMediaUsageMap(pickerGallery, {
      blocks: state.blocks,
      chapters: state.chapters,
      thumbnail: persistedThumbnail,
      persistedBlocks: baselineState.blocks,
      persistedChapters: baselineState.chapters,
      persistedThumbnail,
    });
    const used = new Set();
    usageMap.forEach((info, id) => {
      if (info?.isInUse) used.add(Number(id));
    });
    return used;
  }, [
    pickerGallery,
    state.blocks,
    state.chapters,
    persistedThumbnail,
    baselineState.blocks,
    baselineState.chapters,
  ]);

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
  const handleMobileTabChange = (nextTab) => {
    setMobileTab(nextTab);
    setMobileDrawer(null);
    if (nextTab === 'inspector' && inspectorTab === 'media') {
      setInspectorTab('block');
    }
  };

  const handleToggleLibrary = () => {
    if (isDesktopScreen()) {
      setDesktopLibraryOpen((v) => !v);
    } else {
      setMobileDrawer(null);
      setMobileTab((cur) => (cur === 'blocks' ? 'canvas' : 'blocks'));
    }
  };

  const handleToggleInspector = () => {
    if (isDesktopScreen()) {
      setDesktopInspectorOpen((v) => !v);
    } else {
      setMobileDrawer(null);
      setMobileTab((cur) => (cur === 'inspector' ? 'canvas' : 'inspector'));
    }
  };

  const openLibraryForInsertion = (idx = null) => {
    setInsertIndex(idx);
    if (isDesktopScreen()) {
      setDesktopLibraryOpen(true);
    } else {
      setMobileDrawer(null);
      setMobileTab('blocks');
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
      setMobileTab('canvas');
    }
  };

  const handleMoveBlock = (index, delta) => {
    const result = moveBlockAt(state.blocks, index, delta, {
      hasUnsupportedBlocks: blockMutationsDisabled,
    });
    if (!result.moved) return;
    setState((prev) => ({ ...prev, blocks: result.blocks }));
  };

  const handleReorderBlock = (fromIndex, toIndex) => {
    if (blockMutationsDisabled) return;
    setState((prev) => ({
      ...prev,
      blocks: reorderBlockToIndex(prev.blocks, fromIndex, toIndex),
    }));
  };

  const handleDropMediaOnBlock = (blockId, mediaId) => {
    if (blockMutationsDisabled || isMediaBusy) return;
    const targetBlock = state.blocks.find((b) => String(b.id) === String(blockId));
    if (!targetBlock) return;
    const isMulti =
      targetBlock.type === 'image_grid' || targetBlock.type === 'carousel';
    const maxMedia = isMulti ? BUILDER_LIMITS.maxMediaPerBlock : 1;
    const numericId = Number(mediaId);
    if (!Number.isInteger(numericId) || numericId < 1) return;

    setState((prev) => {
      const latestBlock = prev.blocks.find(
        (b) => String(b.id) === String(blockId)
      );
      if (!latestBlock) return prev;
      const current = Array.isArray(latestBlock.mediaIds)
        ? latestBlock.mediaIds
        : [];
      const nextMediaIds = isMulti
        ? current.some((id) => Number(id) === numericId)
          ? current
          : [...current, numericId]
        : [numericId];

      return {
        ...prev,
        blocks: updateBlockMediaIds(prev.blocks, blockId, nextMediaIds, maxMedia, {
          validMediaIds,
        }),
      };
    });
    setQueryParams({ tab: 'block', block: blockId }, { history: 'replace' });
  };

  const handleOpenPickerForBlock = (blockId) => {
    if (blockMutationsDisabled || (isNew && !createdProjectId)) return;
    setQueryParams({ tab: 'block', block: blockId }, { history: 'replace' });
    setPickerBlockId(blockId);
  };

  const handleUploadFilesForPicker = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || (isNew && !createdProjectId) || isSaving || isMediaBusy) {
      return [];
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
        return [];
      }
      validFiles.push(file);
    }

    if (!validFiles.length) return [];

    const prevIds = new Set(pickerGallery.map((m) => Number(m.id)));
    try {
      const res = await uploadGallery.mutateAsync(validFiles);
      const updatedGallery = Array.isArray(res?.data?.gallery)
        ? res.data.gallery
        : [];
      if (updatedGallery.length > 0) {
        setUploadedMediaCache((prev) => {
          const byId = new Map(prev.map((item) => [Number(item.id), item]));
          updatedGallery.forEach((item) => {
            if (item?.id) byId.set(Number(item.id), item);
          });
          return Array.from(byId.values());
        });
      }
      const newIds = updatedGallery
        .map((m) => Number(m.id))
        .filter((id) => Number.isInteger(id) && id >= 1 && !prevIds.has(id));
      toast.success(
        newIds.length > 1
          ? `${newIds.length} images uploaded.`
          : t.builder.media.uploadSuccess
      );
      return newIds;
    } catch (err) {
      toast.error(err?.message || t.builder.media.uploadFailed);
      return [];
    }
  };

  const handleUploadFilesToBlock = async (blockId, fileList) => {
    const files = Array.from(fileList || []);
    if (
      !files.length ||
      (isNew && !createdProjectId) ||
      blockMutationsDisabled ||
      isSaving ||
      isMediaBusy
    ) {
      return;
    }

    const targetBlock = state.blocks.find((b) => String(b.id) === String(blockId));
    if (!targetBlock) return;

    const isMulti =
      targetBlock.type === 'image_grid' || targetBlock.type === 'carousel';
    const maxMedia = isMulti ? BUILDER_LIMITS.maxMediaPerBlock : 1;

    const validFiles = [];
    for (const file of files) {
      const check = validateImageFile(file);
      if (!check.valid) {
        const reason =
          check.code === 'FILE_TOO_LARGE'
            ? t.builder.imageTooLarge
            : t.builder.imageInvalidMime;
        toast.error(`${file.name}: ${reason}`);
        return;
      }
      validFiles.push(file);
    }

    if (!validFiles.length) return;

    const filesToUpload = isMulti ? validFiles : [validFiles[0]];
    const prevIds = new Set((liveGallery || []).map((m) => Number(m.id)));
    setUploadingBlockId(blockId);
    try {
      const res = await uploadGallery.mutateAsync(filesToUpload);
      const updatedGallery = Array.isArray(res?.data?.gallery)
        ? res.data.gallery
        : [];
      if (updatedGallery.length > 0) {
        setUploadedMediaCache((prev) => {
          const byId = new Map(prev.map((item) => [Number(item.id), item]));
          updatedGallery.forEach((item) => {
            if (item?.id) byId.set(Number(item.id), item);
          });
          return Array.from(byId.values());
        });
      }
      const newIds = updatedGallery
        .map((m) => Number(m.id))
        .filter((id) => Number.isInteger(id) && id >= 1 && !prevIds.has(id));

      if (newIds.length > 0) {
        const nextValidMediaIds = new Set([...validMediaIds, ...newIds]);
        setState((prev) => {
          const latestBlock = prev.blocks.find(
            (b) => String(b.id) === String(blockId)
          );
          if (!latestBlock) return prev;
          const current = Array.isArray(latestBlock.mediaIds)
            ? latestBlock.mediaIds
            : [];
          const nextMediaIds = isMulti
            ? [...current, ...newIds]
            : [newIds[0]];

          return {
            ...prev,
            blocks: updateBlockMediaIds(
              prev.blocks,
              blockId,
              nextMediaIds,
              maxMedia,
              { validMediaIds: nextValidMediaIds }
            ),
          };
        });
        setQueryParams({ tab: 'block', block: blockId }, { history: 'replace' });
      }
      toast.success(
        newIds.length > 1
          ? `${newIds.length} images uploaded and added.`
          : t.builder.media.uploadSuccess
      );
    } catch (err) {
      toast.error(err?.message || t.builder.media.uploadFailed);
    } finally {
      setUploadingBlockId(null);
    }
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

  const removeBlockImmediately = (block) => {
    if (!block || blockMutationsDisabled) return;
    const removedId = block.id;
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
  };

  const handleRequestRemoveBlock = (block) => {
    if (!block || blockMutationsDisabled) return;
    if (isBlockEmpty(block)) {
      removeBlockImmediately(block);
      return;
    }
    setBlockToRemove(block);
  };

  const handleConfirmRemoveBlock = () => {
    if (!blockToRemove) return;
    removeBlockImmediately(blockToRemove);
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
      setUploadedMediaCache((prev) =>
        prev.filter((item) => Number(item.id) !== Number(currentItem.id))
      );
      toast.success(t.builder.media.deleteSuccess);
      setMediaToDelete(null);
    } catch (err) {
      const msg = err?.message || t.builder.media.deleteFailed;
      setMediaDeleteError(msg);
      toast.error(msg);
    }
  };

  const handleCancelClick = () => {
    if (isSaving || isMediaBusy) return;
    if (!isDirty) {
      router.push('/dashboard/projects');
      return;
    }
    setShowCancelConfirm(true);
  };

  useEffect(() => {
    if (!showCancelConfirm) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowCancelConfirm(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCancelConfirm]);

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
      setMobileDrawer(null);
      setMobileTab('inspector');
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

  useBuilderShortcuts({
    enabled:
      !previewOpen &&
      !publishDialogMode &&
      !blockToRemove &&
      !mediaToDelete &&
      !pickerBlockId &&
      !showCancelConfirm &&
      !shortcutsOpen &&
      !mobileDrawer,
    blockMutationsDisabled,
    selectedBlockId,
    onSave: () => handleSave(isNew && !createdProjectId ? false : undefined),
    onDuplicateSelected: () => {
      if (!selectedBlockId) return;
      const idx = state.blocks.findIndex((b) => b.id === selectedBlockId);
      if (idx !== -1) handleDuplicateBlock(idx);
    },
    onMoveSelected: (delta) => {
      if (!selectedBlockId) return;
      const idx = state.blocks.findIndex((b) => b.id === selectedBlockId);
      if (idx !== -1) handleMoveBlock(idx, delta);
    },
    onRequestRemoveSelected: () => {
      if (selectedBlock) handleRequestRemoveBlock(selectedBlock);
    },
    onSelectAdjacentBlock: (delta) => {
      if (state.blocks.length === 0) return;
      const currentIdx = selectedBlockId
        ? state.blocks.findIndex((b) => b.id === selectedBlockId)
        : -1;
      const nextIdx =
        currentIdx === -1
          ? delta > 0
            ? 0
            : state.blocks.length - 1
          : Math.max(0, Math.min(currentIdx + delta, state.blocks.length - 1));
      const nextBlock = state.blocks[nextIdx];
      if (nextBlock) {
        setQueryParams({ tab: 'block', block: nextBlock.id }, { history: 'replace' });
      }
    },
    onDeselectBlock: () => {
      if (!selectedBlockId) return;
      setQueryParams(
        {
          block: null,
          ...(inspectorTab === 'block' ? { tab: 'project' } : {}),
        },
        { history: 'replace' }
      );
    },
    onUndo: handleUndoBlocks,
    onRedo: handleRedoBlocks,
    onToggleShortcuts: () => setShortcutsOpen((prev) => !prev),
    onTogglePreview: () => {
      if (isDesktopScreen()) {
        setPreviewOpen((prev) => !prev);
      } else {
        setMobileTab((cur) => (cur === 'preview' ? 'canvas' : 'preview'));
      }
    },
    onToggleLibrary: handleToggleLibrary,
    onToggleInspector: handleToggleInspector,
    onSwitchInspectorTab: (tabIndex) => {
      const tabs = ['block', 'project', 'theme', 'media'];
      const targetTab = tabs[tabIndex];
      if (!targetTab) return;
      setInspectorTab(targetTab);
      if (isDesktopScreen()) {
        setDesktopInspectorOpen(true);
      } else {
        setMobileDrawer(null);
        setMobileTab('inspector');
      }
    },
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
      className="flex flex-col gap-3 lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-hidden"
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
      <div className="-mx-3 -mt-3 -mb-3 flex h-[calc(100dvh-56px)] flex-col overflow-hidden bg-[#0B0E0B] sm:-mx-4 sm:-mt-4 sm:-mb-4 lg:mx-0 lg:mt-0 lg:mb-0 lg:h-auto lg:min-h-0 lg:flex-1 lg:gap-3 lg:bg-transparent">
        <div className={mobileTab === 'preview' ? 'hidden shrink-0 lg:block' : 'shrink-0'}>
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
            libraryOpen={desktopLibraryOpen || mobileDrawer === 'library' || mobileTab === 'blocks'}
            inspectorOpen={desktopInspectorOpen || mobileDrawer === 'inspector' || mobileTab === 'inspector'}
            onToggleLibrary={handleToggleLibrary}
            onToggleInspector={handleToggleInspector}
            onPreviewClick={() => setPreviewOpen(true)}
            onShortcutsClick={() => setShortcutsOpen(true)}
            onCancelClick={handleCancelClick}
            onBackClick={handleBackNavigation}
            onSaveDraft={() => handleSave(false, 'draft')}
            onOpenPublish={() => setPublishDialogMode('publish')}
            onSaveChanges={() => handleSave(true, 'changes')}
            onOpenUnpublish={() => setPublishDialogMode('unpublish')}
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row lg:gap-3">
          {mobileTab === 'preview' && (
            <ProjectPreviewDialog
              inline
              open={true}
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
              onClose={() => handleMobileTabChange('canvas')}
              t={t}
            />
          )}

          {/* Single BlockLibraryPanel instance: desktop rail OR mobile/tablet tab (< lg) */}
          <div
            className={`${
              mobileTab === 'blocks'
                ? 'flex min-h-0 flex-1 flex-col p-3 lg:hidden'
                : 'hidden'
            } ${
              desktopLibraryOpen
                ? 'lg:flex lg:h-full lg:min-h-0 lg:w-64 lg:shrink-0 lg:flex-col lg:p-0 xl:w-72'
                : 'lg:hidden'
            }`}
          >
            <BlockLibraryPanel
              blocksCount={state.blocks.length}
              blockMutationsDisabled={blockMutationsDisabled}
              insertIndex={insertIndex}
              onClearInsertIndex={() => setInsertIndex(null)}
              onAddBlock={handleAddBlock}
              onClose={() => {
                setMobileDrawer(null);
                setMobileTab('canvas');
                if (isDesktopScreen()) setDesktopLibraryOpen(false);
              }}
            />
          </div>

          <div
            className={
              mobileTab === 'canvas'
                ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5 lg:p-0'
                : 'hidden lg:flex lg:min-h-0 lg:min-w-0 lg:flex-1 lg:flex-col lg:overflow-hidden'
            }
          >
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
              isNew={isNew && !createdProjectId}
              isUploading={uploadGallery.isPending}
              uploadingBlockId={uploadingBlockId}
              onSelectBlock={(id) => {
                setQueryParams({ tab: 'block', block: id }, { history: 'push' });
                if (isDesktopScreen()) {
                  setDesktopInspectorOpen(true);
                }
              }}
              onMoveBlock={handleMoveBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onRequestRemoveBlock={handleRequestRemoveBlock}
              onQuickAddBlock={handleAddBlock}
              onInsertAtIndex={(idx) => openLibraryForInsertion(idx)}
              onReorderBlock={handleReorderBlock}
              onDropLibraryBlock={handleAddBlock}
              onDropMediaOnBlock={handleDropMediaOnBlock}
              onOpenPickerForBlock={handleOpenPickerForBlock}
              onUploadFilesToBlock={handleUploadFilesToBlock}
              onMoveBlockMedia={handleBlockMoveMedia}
              onRemoveBlockMedia={handleBlockRemoveMedia}
              onOpenBlockSettings={(id) => {
                setQueryParams({ tab: 'block', block: id }, { history: 'push' });
                setMobileDrawer(null);
                setMobileTab('inspector');
              }}
            />
          </div>

          {/* Single BuilderInspector instance: desktop rail OR mobile/tablet tab (< lg) */}
          <div
            className={`${
              mobileTab === 'inspector'
                ? 'flex min-h-0 flex-1 flex-col p-3 lg:hidden'
                : 'hidden'
            } ${
              desktopInspectorOpen
                ? 'lg:flex lg:h-full lg:min-h-0 lg:w-80 lg:shrink-0 lg:flex-col lg:p-0 xl:w-96'
                : 'lg:hidden'
            }`}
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
                setMobileTab('canvas');
                if (isDesktopScreen()) setDesktopInspectorOpen(false);
              }}
            />
          </div>
        </div>

        {/* Mobile & Tablet Slim Bottom Action Strip (< lg) */}
        <div className="grid shrink-0 grid-cols-[auto_1fr_1fr] items-center gap-2 border-t border-[#242B24] bg-[#0D110D] px-3 py-2 lg:hidden">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleCancelClick}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#9CA39C] transition-colors hover:bg-[#141A14] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span>{isRtl ? 'إلغاء' : 'Cancel'}</span>
          </button>

          {isNew && !createdProjectId ? (
            <button
              type="button"
              disabled={isSaving || isMediaBusy}
              onClick={() => handleSave(false, 'draft')}
              className="col-span-2 inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#A8FF35] px-3 text-xs font-bold text-[#0D110D] transition-opacity disabled:opacity-50"
            >
              <span>{t.builder.saveDraft}</span>
            </button>
          ) : Boolean(baselineState.is_published) ? (
            <>
              <button
                type="button"
                disabled={isSaving || isMediaBusy}
                onClick={() => setPublishDialogMode('unpublish')}
                className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg border border-[#242B24] bg-[#141A14] px-3 text-xs font-semibold text-[#E5E9E5] transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:opacity-50"
              >
                <span>{t.builder.unpublish}</span>
              </button>
              <button
                type="button"
                disabled={isSaving || isMediaBusy}
                onClick={() => handleSave(true, 'changes')}
                className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#A8FF35] px-3 text-xs font-bold text-[#0D110D] transition-opacity disabled:opacity-50"
              >
                <span>{t.builder.saveChanges}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isSaving || isMediaBusy}
                onClick={() => handleSave(false, 'draft')}
                className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg border border-[#242B24] bg-[#141A14] px-3 text-xs font-semibold text-[#E5E9E5] transition-colors hover:border-[#3A463A] hover:text-white disabled:opacity-50"
              >
                <span>{t.builder.saveDraft}</span>
              </button>
              <button
                type="button"
                disabled={isSaving || isMediaBusy}
                onClick={() => setPublishDialogMode('publish')}
                className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#A8FF35] px-3 text-xs font-bold text-[#0D110D] transition-opacity disabled:opacity-50"
              >
                <span>{t.builder.publish}</span>
              </button>
            </>
          )}
        </div>

        <MobileBottomNav
          activeTab={mobileTab}
          previewOpen={previewOpen}
          onTabChange={handleMobileTabChange}
          onPreviewClick={() => handleMobileTabChange('preview')}
          isRtl={isRtl}
        />

        <div className="hidden shrink-0 lg:block">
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

      {pickerBlock && (
        <ProjectMediaPicker
          key={`canvas-picker-${pickerBlock.id}`}
          open={true}
          mode={
            pickerBlock.type === 'image_grid' || pickerBlock.type === 'carousel'
              ? 'multiple'
              : 'single'
          }
          maxSelect={
            pickerBlock.type === 'image_grid' || pickerBlock.type === 'carousel'
              ? BUILDER_LIMITS.maxMediaPerBlock
              : 1
          }
          gallery={pickerGallery}
          initialSelectedIds={
            Array.isArray(pickerBlock.mediaIds) ? pickerBlock.mediaIds : []
          }
          usedIds={pickerUsedIds}
          isNew={isNew && !createdProjectId}
          isUploading={uploadGallery.isPending}
          onUploadFiles={handleUploadFilesForPicker}
          onApply={(nextIds) => {
            const maxMedia =
              pickerBlock.type === 'image_grid' || pickerBlock.type === 'carousel'
                ? BUILDER_LIMITS.maxMediaPerBlock
                : 1;
            handleBlockMediaIdsChange(pickerBlock.id, nextIds, maxMedia);
          }}
          onClose={() => setPickerBlockId(null)}
        />
      )}
      {showCancelConfirm && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-confirm-title"
          onClick={() => setShowCancelConfirm(false)}
          className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#242B24] bg-[#0D110D] p-5 text-[#E5E9E5] shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/10 text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3
                  id="cancel-confirm-title"
                  className="text-sm font-bold text-white"
                >
                  {isRtl
                    ? 'تجاهل التغييرات غير المحفوظة؟'
                    : 'Discard unsaved changes?'}
                </h3>
                <p className="text-xs leading-relaxed text-[#9CA39C]">
                  {isRtl
                    ? 'لديك تعديلات غير محفوظة في هذا المشروع. ستُفقد التعديلات إذا غادرت الآن.'
                    : 'You have unsaved changes in this project. Leaving now will discard them.'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                className="h-8 cursor-pointer rounded-lg border border-[#242B24] bg-[#141A14] px-3 text-xs font-semibold text-[#E5E9E5] transition-colors hover:border-[#3A463A] hover:text-white focus:outline-none"
              >
                {isRtl ? 'متابعة التعديل' : 'Keep Editing'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelConfirm(false);
                  router.push('/dashboard/projects');
                }}
                className="h-8 cursor-pointer rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 text-xs font-bold text-rose-300 transition-colors hover:bg-rose-500/25 focus:outline-none"
              >
                {isRtl ? 'تجاهل ومغادرة' : 'Discard & Leave'}
              </button>
            </div>
          </div>
        </div>
      )}
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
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
