'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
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
import { BLOCK_ICONS } from './projects/builder/BlockLibraryPanel';
import { BlockContextMenu } from './projects/builder/BlockContextMenu';
import BuilderLeftPanel from './projects/builder/shared/BuilderLeftPanel';
import { resolveOutlineReorderByIds } from './projects/builder/shared/blockOutlineUtils';
import {
  createQuickInsertTarget,
  resolveQuickInsertIndex,
} from './projects/builder/shared/quickInsertUtils';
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
  hydrateProjectState,
  planProjectSave,
} from './projects/builder/builderSerializer';
import { useEditorHistory } from './projects/builder/history/useEditorHistory';
import {
  formatValidationError,
  isValidEmbedUrl,
  reconcileValidationErrors,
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
  formatFocusParam,
  parseFocusParam,
  resolveEffectivePanelVisibility,
  resolveExplicitPanelAction,
} from './projects/builder/shared/focusModeUtils';
import {
  resolveBlockTargetIndex,
  shouldSuppressBuilderContextMenu,
} from './projects/builder/shared/blockContextMenuUtils';
import {
  buildValidationSummary,
  resolvePublicationStatus,
  resolveSaveStatus,
} from './projects/builder/shared/publicationUiUtils';
import {
  attachUploadedMediaToBlock,
  buildUploadBatches,
  executeBatchedGalleryUpload,
  getBuilderMutationLockState,
  partitionUploadFiles,
} from './projects/builder/shared/mediaUploadUtils';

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
  const mediaLockRef = useRef(false);
  const editorSessionRef = useRef(0);
  const prevProjectIdRef = useRef(projectId);
  const isMountedRef = useRef(true);
  const stateRef = useRef(state);
  const validMediaIdsRef = useRef(null);
  const errorsRef = useRef(errors);
  const prevReconcileStateRef = useRef(state);
  const deletedMediaUrlsRef = useRef(new Set());

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    errorsRef.current = errors;
  }, [errors]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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
  const zoomParam = queryValues.zoom;
  const setZoomParam = useCallback(
    (nextZoom) => setQueryParam('zoom', nextZoom, { history: 'replace' }),
    [setQueryParam]
  );
  const focusMode = parseFocusParam(queryValues.focus);
  const setFocusMode = useCallback(
    (nextFocus) =>
      setQueryParam('focus', formatFocusParam(Boolean(nextFocus)), {
        history: 'replace',
      }),
    [setQueryParam]
  );

  useEffect(() => {
    canonicalizeQuery({
      keys: ['tab', 'lang', 'viewport', 'panel', 'library', 'zoom', 'focus'],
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
  const mobilePanel = queryValues.panel; // 'canvas' | 'blocks' | 'inspector'
  const libraryTab = queryValues.library; // 'blocks' | 'outline'
  const setLibraryTab = useCallback(
    (nextTab) => setQueryParam('library', nextTab, { history: 'replace' }),
    [setQueryParam]
  );
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const {
    effectiveFocusMode,
    effectiveLibraryOpen,
    effectiveInspectorOpen,
  } = resolveEffectivePanelVisibility({
    desktopLibraryOpen,
    desktopInspectorOpen,
    focusMode,
    isDesktop: !isMobileViewport,
  });
  const [scrollRequest, setScrollRequest] = useState(null);
  const scrollNonceRef = useRef(0);
  const [contextMenu, setContextMenu] = useState(null);
  const contextMenuTriggerRef = useRef(null);
  const contextMenuFocusRestoreRef = useRef(null);
  const contextMenuId = useId();
  const handleCloseContextMenu = useCallback(() => {
    contextMenuTriggerRef.current = null;
    setContextMenu(null);
  }, []);
  const handleOpenContextMenu = useCallback(
    ({ blockId, anchor, originPanel = 'canvas', triggerEl = null, focusRestoreEl = null }) => {
      setContextMenu((prev) => {
        if (
          triggerEl &&
          prev &&
          prev.isTriggerButton &&
          String(prev.blockId) === String(blockId) &&
          prev.originPanel === originPanel
        ) {
          return null;
        }
        return {
          blockId,
          anchor,
          originPanel,
          isTriggerButton: Boolean(triggerEl),
        };
      });
      contextMenuTriggerRef.current = triggerEl;
      contextMenuFocusRestoreRef.current = focusRestoreEl;
    },
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => {
      setIsMobileViewport(mq.matches);
      if (!mq.matches) {
        setMobilePreviewOpen(false);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const [insertIndex, setInsertIndex] = useState(null);
  const [blockToRemove, setBlockToRemove] = useState(null);
  const [loadedEmbedPreviews, setLoadedEmbedPreviews] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploadingBlockId, setUploadingBlockId] = useState(null);
  const [uploadedMediaCache, setUploadedMediaCache] = useState([]);
  const [pickerBlockId, setPickerBlockId] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const {
    canUndo,
    canRedo,
    recordTransaction,
    finalizeGroup,
    undo: stepUndo,
    redo: stepRedo,
    resetHistory,
  } = useEditorHistory(state);

  useEffect(() => {
    if (prevProjectIdRef.current !== projectId) {
      prevProjectIdRef.current = projectId;
      editorSessionRef.current += 1;
      mediaLockRef.current = false;
      resetHistory(stateRef.current);
    }
  }, [projectId, resetHistory]);

  const applyNextState = (updaterOrNext, meta = {}) => {
    const current = stateRef.current;
    const next =
      typeof updaterOrNext === 'function' ? updaterOrNext(current) : updaterOrNext;
    if (!next || next === current) return;
    stateRef.current = next;
    setState(next);
    recordTransaction(next, meta);
  };

  const syncTextMirrorsFromState = (restoredState) => {
    setTagsText({
      en: Array.isArray(restoredState?.tags?.en) ? restoredState.tags.en.join(', ') : '',
      ar: Array.isArray(restoredState?.tags?.ar) ? restoredState.tags.ar.join(', ') : '',
    });
    setMetricsText({
      en: Array.isArray(restoredState?.metrics?.en) ? restoredState.metrics.en.join(', ') : '',
      ar: Array.isArray(restoredState?.metrics?.ar) ? restoredState.metrics.ar.join(', ') : '',
    });
  };

  const handleUndo = () => {
    if (!canMutateBlocks() || partialSavePending) return;
    finalizeGroup();
    const res = stepUndo(stateRef.current, {
      validMediaIds: validMediaIdsRef.current,
      mediaInventoryTrusted: !isFetchingProject && Array.isArray(liveGallery),
      deletedMediaUrls: deletedMediaUrlsRef.current,
    });
    if (!res.applied) {
      if (res.blockedReason === 'MISSING_MEDIA') {
        toast.error(t.builder.media.historyMissingMedia);
      }
      return;
    }
    stateRef.current = res.nextState;
    setState(res.nextState);
    syncTextMirrorsFromState(res.nextState);
  };

  const handleRedo = () => {
    if (!canMutateBlocks() || partialSavePending) return;
    finalizeGroup();
    const res = stepRedo(stateRef.current, {
      validMediaIds: validMediaIdsRef.current,
      mediaInventoryTrusted: !isFetchingProject && Array.isArray(liveGallery),
      deletedMediaUrls: deletedMediaUrlsRef.current,
    });
    if (!res.applied) {
      if (res.blockedReason === 'MISSING_MEDIA') {
        toast.error(t.builder.media.historyMissingMedia);
      }
      return;
    }
    stateRef.current = res.nextState;
    setState(res.nextState);
    syncTextMirrorsFromState(res.nextState);
  };

  const effectiveUploadProjectId = createdProjectId ?? projectId;
  const createProject = useCreateProject();
  const updateProject = useUpdateProject(projectId);
  const uploadGallery = useUploadProjectGallery(effectiveUploadProjectId);
  const deleteMedia = useDeleteProjectMedia(effectiveUploadProjectId);
  const reorderMedia = useReorderProjectMedia(effectiveUploadProjectId);
  const isSaving =
    isSavingLocal || createProject.isPending || updateProject.isPending;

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

  useEffect(() => {
    validMediaIdsRef.current = validMediaIds;
  }, [validMediaIds]);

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

  useEffect(() => {
    const prevState = prevReconcileStateRef.current;
    prevReconcileStateRef.current = state;
    if (prevState === state) return;
    const currentErrors = errorsRef.current;
    if (Object.keys(currentErrors || {}).length === 0) return;
    const reconciled = reconcileValidationErrors(
      currentErrors,
      prevState,
      state,
      liveValidation.errors,
      (code) => formatValidationError(code, t)
    );
    if (reconciled !== currentErrors) {
      setErrors(reconciled);
      if (Object.keys(reconciled).length === 0) {
        setFormError(null);
      }
    }
  }, [state, liveValidation.errors, t]);

  const isMediaBusy =
    uploadGallery.isPending || deleteMedia.isPending || reorderMedia.isPending;
  const lockState = getBuilderMutationLockState({
    hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
    isSaving,
    isMediaBusy,
  });
  const blockMutationsDisabled = lockState.blockMutationsDisabled;

  const canMutateBlocks = () =>
    !getBuilderMutationLockState({
      hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
      isSaving,
      isSaveLocked: saveLockRef.current,
      isMediaBusy,
      isMediaLocked: mediaLockRef.current,
    }).blockMutationsDisabled;

  const canMutateMetadata = () =>
    !getBuilderMutationLockState({
      isSaving,
      isSaveLocked: saveLockRef.current,
    }).metadataMutationsDisabled;

  const safeSetMetadataState = (updater) => {
    if (!canMutateMetadata()) return;
    const current = stateRef.current;
    const next = typeof updater === 'function' ? updater(current) : updater;
    if (!next || next === current) return;
    const changedKeys = Object.keys(next).filter((k) => next[k] !== current[k]);
    const groupKey =
      changedKeys.length > 0 ? `meta:${changedKeys.sort().join(',')}` : null;
    applyNextState(next, { actionId: 'metadata_edit', groupKey });
  };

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
    setMobileDrawer(null);
    if (nextTab === 'preview') {
      setMobilePreviewOpen(true);
      return;
    }
    setMobilePreviewOpen(false);
    setQueryParam('panel', nextTab, { history: 'push' });
  };

  const handleToggleLibrary = () => {
    if (isDesktopScreen()) {
      const next = resolveExplicitPanelAction({
        panel: 'library',
        action: 'toggle',
        desktopLibraryOpen,
        desktopInspectorOpen,
        focusMode,
      });
      if (next.nextFocusMode !== focusMode) {
        setFocusMode(next.nextFocusMode);
      }
      setDesktopLibraryOpen(next.nextLibraryOpen);
    } else {
      setMobileDrawer(null);
      setMobilePreviewOpen(false);
      setQueryParam('panel', mobilePanel === 'blocks' ? 'canvas' : 'blocks', {
        history: 'push',
      });
    }
  };

  const handleToggleInspector = () => {
    if (isDesktopScreen()) {
      const next = resolveExplicitPanelAction({
        panel: 'inspector',
        action: 'toggle',
        desktopLibraryOpen,
        desktopInspectorOpen,
        focusMode,
      });
      if (next.nextFocusMode !== focusMode) {
        setFocusMode(next.nextFocusMode);
      }
      setDesktopInspectorOpen(next.nextInspectorOpen);
    } else {
      setMobileDrawer(null);
      setMobilePreviewOpen(false);
      setQueryParam('panel', mobilePanel === 'inspector' ? 'canvas' : 'inspector', {
        history: 'push',
      });
    }
  };

  const openLibraryForInsertion = (idx = null) => {
    setInsertIndex(idx);
    if (isDesktopScreen()) {
      const next = resolveExplicitPanelAction({
        panel: 'library',
        action: 'open',
        desktopLibraryOpen,
        desktopInspectorOpen,
        focusMode,
      });
      if (next.nextFocusMode !== focusMode) {
        setFocusMode(next.nextFocusMode);
      }
      setDesktopLibraryOpen(next.nextLibraryOpen);
    } else {
      setMobileDrawer(null);
      setMobilePreviewOpen(false);
      setQueryParam('panel', 'blocks', { history: 'replace' });
    }
  };

  // ── Block Mutation Helpers (enforcing 60-block cap & unknown-block safety) ──
  const handleAddBlock = (type, atIdx = null) => {
    if (!canMutateBlocks() || !isSupportedBlockType(type)) return;
    const currentBlocks = stateRef.current.blocks;
    const targetIdx = atIdx !== null ? atIdx : currentBlocks.length;
    const result = insertBlockAt(currentBlocks, type, targetIdx, {
      hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
    });
    if (!result.insertedBlock) return;

    applyNextState(
      (prev) => ({ ...prev, blocks: result.blocks }),
      { actionId: 'add_block', blockId: result.insertedBlock.id }
    );
    setInsertIndex(null);
    scrollNonceRef.current += 1;
    setScrollRequest({ blockId: result.insertedBlock.id, nonce: scrollNonceRef.current });
    if (isDesktopScreen()) {
      setQueryParams(
        { tab: 'block', block: result.insertedBlock.id },
        { history: 'replace' }
      );
      if (!focusMode) {
        setDesktopInspectorOpen(true);
      }
    } else {
      setMobileDrawer(null);
      setMobilePreviewOpen(false);
      setQueryParams(
        { panel: 'canvas', tab: 'block', block: result.insertedBlock.id },
        { history: 'replace' }
      );
    }
  };

  const handleMoveBlock = (index, delta) => {
    if (!canMutateBlocks()) return;
    const result = moveBlockAt(stateRef.current.blocks, index, delta, {
      hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
    });
    if (!result.moved) return;
    applyNextState(
      (prev) => ({ ...prev, blocks: result.blocks }),
      { actionId: 'move_block', blockId: result.blocks[index + delta]?.id }
    );
  };

  const handleReorderBlock = (fromIndex, toIndex) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: reorderBlockToIndex(prev.blocks, fromIndex, toIndex),
      }),
      { actionId: 'reorder_block' }
    );
  };

  const handleReorderBlockByIds = (sourceBlockId, targetBlockId, position) => {
    if (!canMutateBlocks()) return;
    const resolved = resolveOutlineReorderByIds(
      stateRef.current.blocks,
      sourceBlockId,
      targetBlockId,
      position
    );
    if (!resolved) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: reorderBlockToIndex(
          prev.blocks,
          resolved.fromIndex,
          resolved.toIndex
        ),
      }),
      { actionId: 'reorder_block', blockId: sourceBlockId }
    );
  };

  const handleSelectBlockFromOutline = (id) => {
    setMobileDrawer(null);
    setMobilePreviewOpen(false);
    scrollNonceRef.current += 1;
    setScrollRequest({ blockId: id, nonce: scrollNonceRef.current });
    if (isDesktopScreen()) {
      setQueryParams({ tab: 'block', block: id }, { history: 'push' });
      if (!focusMode) {
        setDesktopInspectorOpen(true);
      }
    } else {
      setQueryParams(
        { panel: 'canvas', tab: 'block', block: id },
        { history: 'push' }
      );
    }
  };

  const handleDropMediaOnBlock = (blockId, mediaId) => {
    if (!canMutateBlocks()) return;
    const targetBlock = state.blocks.find((b) => String(b.id) === String(blockId));
    if (!targetBlock) return;
    const isMulti =
      targetBlock.type === 'image_grid' || targetBlock.type === 'carousel';
    const maxMedia = isMulti ? BUILDER_LIMITS.maxMediaPerBlock : 1;
    const numericId = Number(mediaId);
    if (!Number.isInteger(numericId) || numericId < 1) return;

    applyNextState(
      (prev) => {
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
      },
      { actionId: 'drop_media', blockId }
    );
    setQueryParams({ tab: 'block', block: blockId }, { history: 'replace' });
  };

  const handleOpenPickerForBlock = (blockId) => {
    if (!canMutateBlocks() || (isNew && !createdProjectId)) return;
    setQueryParams({ tab: 'block', block: blockId }, { history: 'replace' });
    setPickerBlockId(blockId);
  };

  const notifyRejectedFiles = (rejectedFiles) => {
    if (!rejectedFiles?.length) return;
    for (const { file, code } of rejectedFiles) {
      const reason =
        code === 'FILE_TOO_LARGE'
          ? t.builder.imageTooLarge
          : t.builder.imageInvalidMime;
      toast.error(`${file.name}: ${reason}`);
    }
  };

  const handleUploadFilesForPicker = async (fileList) => {
    const files = Array.from(fileList || []);
    if (
      !files.length ||
      (isNew && !createdProjectId) ||
      saveLockRef.current ||
      isSaving ||
      mediaLockRef.current ||
      isMediaBusy
    ) {
      return [];
    }

    const { validFiles, rejectedFiles } = partitionUploadFiles(files);
    notifyRejectedFiles(rejectedFiles);
    if (!validFiles.length) return [];

    const batches = buildUploadBatches(validFiles);
    const prevIds = new Set(pickerGallery.map((m) => Number(m.id)));
    const sessionEpoch = editorSessionRef.current;
    mediaLockRef.current = true;
    try {
      const {
        uploadedIds,
        latestGallery,
        failedBatches,
        lastError,
      } = await executeBatchedGalleryUpload(
        batches,
        (batch) => uploadGallery.mutateAsync(batch),
        prevIds
      );

      if (!isMountedRef.current || editorSessionRef.current !== sessionEpoch) {
        return [];
      }

      if (latestGallery.length > 0) {
        setUploadedMediaCache((prev) => {
          const byId = new Map(prev.map((item) => [Number(item.id), item]));
          latestGallery.forEach((item) => {
            if (item?.id) byId.set(Number(item.id), item);
          });
          return Array.from(byId.values());
        });
      }

      if (uploadedIds.length === 0) {
        toast.error(lastError?.message || t.builder.media.uploadFailed);
        return [];
      }

      if (failedBatches > 0) {
        toast.error(t.builder.media.uploadPartial);
      } else {
        toast.success(
          uploadedIds.length > 1
            ? `${uploadedIds.length} images uploaded.`
            : t.builder.media.uploadSuccess
        );
      }
      return uploadedIds;
    } finally {
      mediaLockRef.current = false;
    }
  };

  const handleUploadFilesToBlock = async (blockId, fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || (isNew && !createdProjectId) || !canMutateBlocks()) {
      return;
    }

    const targetBlock = state.blocks.find((b) => String(b.id) === String(blockId));
    if (!targetBlock) return;

    const expectedBlockType = targetBlock.type;
    const isMulti =
      expectedBlockType === 'image_grid' || expectedBlockType === 'carousel';
    const maxMedia = isMulti ? BUILDER_LIMITS.maxMediaPerBlock : 1;
    const currentMediaCount = Array.isArray(targetBlock.mediaIds)
      ? targetBlock.mediaIds.length
      : 0;
    const remainingCapacity = isMulti
      ? Math.max(0, maxMedia - currentMediaCount)
      : 1;

    if (isMulti && remainingCapacity === 0) {
      toast.error(t.builder.media.uploadCapacityReached);
      return;
    }

    const { cappedFiles, rejectedFiles, skippedForCapacity } =
      partitionUploadFiles(files, { maxAttachable: remainingCapacity });
    notifyRejectedFiles(rejectedFiles);

    if (skippedForCapacity.length > 0 && cappedFiles.length > 0) {
      toast(t.builder.media.uploadCapacityReached);
    }

    if (!cappedFiles.length) return;

    const batches = buildUploadBatches(cappedFiles);
    const prevIds = new Set((liveGallery || []).map((m) => Number(m.id)));
    const sessionEpoch = editorSessionRef.current;

    mediaLockRef.current = true;
    setUploadingBlockId(blockId);
    try {
      const {
        uploadedIds,
        latestGallery,
        failedBatches,
        lastError,
      } = await executeBatchedGalleryUpload(
        batches,
        (batch) => uploadGallery.mutateAsync(batch),
        prevIds
      );

      if (!isMountedRef.current || editorSessionRef.current !== sessionEpoch) {
        return;
      }

      if (latestGallery.length > 0) {
        setUploadedMediaCache((prev) => {
          const byId = new Map(prev.map((item) => [Number(item.id), item]));
          latestGallery.forEach((item) => {
            if (item?.id) byId.set(Number(item.id), item);
          });
          return Array.from(byId.values());
        });
      }

      if (uploadedIds.length === 0) {
        toast.error(lastError?.message || t.builder.media.uploadFailed);
        return;
      }

      let attachOutcome = { attached: false, attachedCount: 0, reason: null };
      applyNextState(
        (prev) => {
          const res = attachUploadedMediaToBlock({
            blocks: prev.blocks,
            blockId,
            expectedBlockType,
            uploadedIds,
            validMediaIds,
            maxMediaPerBlock: maxMedia,
          });
          attachOutcome = res;
          return res.attached ? { ...prev, blocks: res.blocks } : prev;
        },
        { actionId: 'upload_media', blockId }
      );

      if (!attachOutcome.attached) {
        toast(
          attachOutcome.reason === 'CAPACITY_FULL'
            ? t.builder.media.uploadCapacityReached
            : t.builder.media.uploadSavedToGalleryOnly
        );
      } else if (failedBatches > 0) {
        toast.error(t.builder.media.uploadPartial);
      } else {
        toast.success(
          attachOutcome.attachedCount > 1
            ? `${attachOutcome.attachedCount} images uploaded and added.`
            : t.builder.media.uploadSuccess
        );
      }
    } finally {
      mediaLockRef.current = false;
      if (isMountedRef.current) {
        setUploadingBlockId(null);
      }
    }
  };

  const handleDuplicateBlock = (index) => {
    if (!canMutateBlocks()) return;
    const result = duplicateBlockAt(stateRef.current.blocks, index, {
      hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
    });
    if (!result.duplicatedBlock) return;
    applyNextState(
      (prev) => ({ ...prev, blocks: result.blocks }),
      { actionId: 'duplicate_block', blockId: result.duplicatedBlock.id }
    );
    setQueryParams(
      { tab: 'block', block: result.duplicatedBlock.id },
      { history: 'replace' }
    );
  };

  const removeBlockImmediately = (block) => {
    if (!block || !canMutateBlocks()) return;
    const removedId = block.id;
    const result = removeBlockById(state.blocks, removedId, {
      hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
    });
    if (result.removed) {
      applyNextState(
        (prev) => ({ ...prev, blocks: result.blocks }),
        { actionId: 'remove_block', blockId: removedId }
      );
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

  const handleDuplicateBlockById = (blockId) => {
    const idx = resolveBlockTargetIndex(stateRef.current.blocks, blockId);
    if (idx === -1) return;
    handleDuplicateBlock(idx);
  };

  const handleMoveBlockById = (blockId, delta) => {
    const idx = resolveBlockTargetIndex(stateRef.current.blocks, blockId);
    if (idx === -1) return;
    handleMoveBlock(idx, delta);
  };

  const handleQuickInsertBlock = (target, type) => {
    if (!canMutateBlocks() || partialSavePending) return;
    if (!isSupportedBlockType(type)) return;
    const resolvedIndex = resolveQuickInsertIndex(stateRef.current.blocks, target);
    if (resolvedIndex === -1) return;
    handleAddBlock(type, resolvedIndex);
  };

  const handleInsertBlockRelative = (targetBlockId, placement, type) => {
    if (placement !== 'above' && placement !== 'below') return;
    const target = createQuickInsertTarget({
      mode: placement === 'above' ? 'before' : 'after',
      targetBlockId,
    });
    if (!target) return;
    handleQuickInsertBlock(target, type);
  };

  const handleRequestRemoveBlockById = (blockId) => {
    const block = stateRef.current.blocks.find(
      (b) => String(b.id) === String(blockId)
    );
    if (!block) return;
    handleRequestRemoveBlock(block);
  };

  const handleRequestRemoveBlock = (block) => {
    if (!block || !canMutateBlocks()) return;
    if (isBlockEmpty(block)) {
      removeBlockImmediately(block);
      return;
    }
    setBlockToRemove(block);
  };

  const handleConfirmRemoveBlock = () => {
    if (!blockToRemove || !canMutateBlocks()) return;
    removeBlockImmediately(blockToRemove);
    setBlockToRemove(null);
  };

  const handleBlockLayoutChange = (blockId, patch) => {
    if (!canMutateBlocks()) return;
    const keys = Object.keys(patch || {}).sort().join(',');
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: updateBlockLayout(prev.blocks, blockId, patch),
      }),
      {
        actionId: 'block_layout',
        blockId,
        groupKey: keys ? `block-layout:${blockId}:${keys}` : null,
      }
    );
  };

  const handleBlockContentChange = (blockId, locale, patch) => {
    if (!canMutateBlocks()) return;
    const keys = Object.keys(patch || {}).sort().join(',');
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: updateBlockContent(prev.blocks, blockId, locale, patch),
      }),
      {
        actionId: 'block_content',
        blockId,
        groupKey: `block-content:${blockId}:${locale}:${keys}`,
      }
    );
  };

  const handleBlockEmbedUrlChange = (blockId, rawUrl) => {
    if (!canMutateBlocks()) return;
    setLoadedEmbedPreviews((prev) => {
      if (!prev[blockId]) return prev;
      const next = { ...prev };
      delete next[blockId];
      return next;
    });
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: updateBlockEmbedUrl(prev.blocks, blockId, rawUrl, {
          hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
        }),
      }),
      {
        actionId: 'block_embed',
        blockId,
        groupKey: `block-embed:${blockId}`,
      }
    );
  };

  const handleBlockMediaIdsChange = (blockId, mediaIds, maxMedia) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: updateBlockMediaIds(prev.blocks, blockId, mediaIds, maxMedia, {
          validMediaIds,
        }),
      }),
      { actionId: 'block_media_ids', blockId }
    );
  };

  const handleBlockMoveMedia = (blockId, index, delta) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: moveBlockMediaReference(prev.blocks, blockId, index, delta),
      }),
      { actionId: 'block_move_media', blockId }
    );
  };

  const handleBlockRemoveMedia = (blockId, mediaId) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: removeBlockMediaReference(prev.blocks, blockId, mediaId),
      }),
      { actionId: 'block_remove_media', blockId }
    );
  };

  const handleBlockAddListItem = (blockId, locale, arrayKey, newItem) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: addLocaleListItem(prev.blocks, blockId, locale, arrayKey, newItem, {
          hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
        }),
      }),
      { actionId: 'block_add_list_item', blockId }
    );
  };

  const handleBlockUpdateListItem = (blockId, locale, arrayKey, index, patch) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: updateLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, patch, {
          hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
        }),
      }),
      {
        actionId: 'block_update_list_item',
        blockId,
        groupKey: `block-list:${blockId}:${locale}:${arrayKey}:${index}`,
      }
    );
  };

  const handleBlockMoveListItem = (blockId, locale, arrayKey, index, delta) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: moveLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, delta, {
          hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
        }),
      }),
      { actionId: 'block_move_list_item', blockId }
    );
  };

  const handleBlockRemoveListItem = (blockId, locale, arrayKey, index) => {
    if (!canMutateBlocks()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        blocks: removeLocaleListItem(prev.blocks, blockId, locale, arrayKey, index, {
          hasUnsupportedBlocks: liveValidation.hasUnsupportedBlocks,
        }),
      }),
      { actionId: 'block_remove_list_item', blockId }
    );
  };

  // ── Field & Chapter Helpers ─────────────────────────────────────────────────
  const setLocalized = (field, locale, value) => {
    if (!canMutateMetadata()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        [field]: { ...prev[field], [locale]: value },
      }),
      {
        actionId: 'localized_field',
        groupKey: `meta:${field}:${locale}`,
      }
    );
  };

  const addChapter = () => {
    if (!canMutateMetadata()) return;
    applyNextState(
      (prev) => ({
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
      }),
      { actionId: 'add_chapter' }
    );
  };

  const updateChapter = (index, field, locale, value) => {
    if (!canMutateMetadata()) return;
    applyNextState(
      (prev) => {
        const next = [...prev.chapters];
        next[index] = {
          ...next[index],
          [field]: { ...next[index][field], [locale]: value },
        };
        return { ...prev, chapters: next };
      },
      {
        actionId: 'update_chapter',
        groupKey: `chapter:${index}:${field}:${locale}`,
      }
    );
  };

  const moveChapter = (index, delta) => {
    if (!canMutateMetadata()) return;
    applyNextState(
      (prev) => {
        const target = index + delta;
        if (target < 0 || target >= prev.chapters.length) return prev;
        const next = [...prev.chapters];
        const [item] = next.splice(index, 1);
        next.splice(target, 0, item);
        return { ...prev, chapters: next };
      },
      { actionId: 'move_chapter' }
    );
  };

  const removeChapter = (index) => {
    if (!canMutateMetadata()) return;
    applyNextState(
      (prev) => ({
        ...prev,
        chapters: prev.chapters.filter((_, i) => i !== index),
      }),
      { actionId: 'remove_chapter' }
    );
  };

  // ── Media Handlers ──────────────────────────────────────────────────────────
  const handleThumbnailChange = (e) => {
    if (!canMutateMetadata()) {
      e.target.value = '';
      return;
    }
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
    if (
      !files.length ||
      isNew ||
      partialSavePending ||
      saveLockRef.current ||
      isSaving ||
      mediaLockRef.current ||
      isMediaBusy
    ) {
      return;
    }

    const { validFiles, rejectedFiles } = partitionUploadFiles(files);
    notifyRejectedFiles(rejectedFiles);
    if (!validFiles.length) return;

    const batches = buildUploadBatches(validFiles);
    const prevIds = new Set((liveGallery || []).map((m) => Number(m.id)));
    const sessionEpoch = editorSessionRef.current;

    mediaLockRef.current = true;
    try {
      const {
        uploadedIds,
        latestGallery,
        failedBatches,
        lastError,
      } = await executeBatchedGalleryUpload(
        batches,
        (batch) => uploadGallery.mutateAsync(batch),
        prevIds
      );

      if (!isMountedRef.current || editorSessionRef.current !== sessionEpoch) {
        return;
      }

      if (latestGallery.length > 0) {
        setUploadedMediaCache((prev) => {
          const byId = new Map(prev.map((item) => [Number(item.id), item]));
          latestGallery.forEach((item) => {
            if (item?.id) byId.set(Number(item.id), item);
          });
          return Array.from(byId.values());
        });
      }

      if (uploadedIds.length > 0 && failedBatches === 0) {
        toast.success(t.builder.media.uploadSuccess);
      } else if (uploadedIds.length > 0 && failedBatches > 0) {
        toast.error(t.builder.media.uploadPartial);
      } else {
        toast.error(lastError?.message || t.builder.media.uploadFailed);
      }
    } finally {
      mediaLockRef.current = false;
    }
  };

  const handleDeleteGalleryImage = (img) => {
    if (saveLockRef.current || isSaving || mediaLockRef.current || isMediaBusy) {
      return;
    }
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
    if (
      !mediaToDelete ||
      mediaLockRef.current ||
      deleteMedia.isPending ||
      saveLockRef.current ||
      isSaving
    ) {
      return;
    }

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

    const sessionEpoch = editorSessionRef.current;
    mediaLockRef.current = true;
    setMediaDeleteError(null);
    try {
      await deleteMedia.mutateAsync(currentItem.id);
      if (!isMountedRef.current || editorSessionRef.current !== sessionEpoch) {
        return;
      }
      if (typeof currentItem.url === 'string' && currentItem.url.trim()) {
        deletedMediaUrlsRef.current.add(currentItem.url.trim());
      }
      setUploadedMediaCache((prev) =>
        prev.filter((item) => Number(item.id) !== Number(currentItem.id))
      );
      toast.success(t.builder.media.deleteSuccess);
      setMediaToDelete(null);
    } catch (err) {
      if (!isMountedRef.current) return;
      const msg = err?.message || t.builder.media.deleteFailed;
      setMediaDeleteError(msg);
      toast.error(msg);
    } finally {
      mediaLockRef.current = false;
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

    if (isDesktopScreen()) {
      if (hasTargetBlock) {
        setQueryParams(
          { tab: nextTab, block: target.blockId, ...(focusMode ? { focus: null } : {}) },
          { history: 'replace' }
        );
      } else {
        setQueryParams(
          { tab: nextTab, ...(focusMode ? { focus: null } : {}) },
          { history: 'replace' }
        );
      }
      setDesktopInspectorOpen(true);
    } else {
      setMobileDrawer(null);
      setMobilePreviewOpen(false);
      setQueryParams(
        {
          panel: 'inspector',
          tab: nextTab,
          ...(hasTargetBlock ? { block: target.blockId } : {}),
        },
        { history: 'replace' }
      );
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
    finalizeGroup();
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
        resetHistory(res?.data ? hydrateProjectState(res.data) : stateRef.current);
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
          resetHistory(
            (thumbRes?.data || createRes?.data)
              ? hydrateProjectState(thumbRes?.data || createRes?.data)
              : stateRef.current
          );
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
        resetHistory(res?.data ? hydrateProjectState(res.data) : stateRef.current);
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
          resetHistory(step2Res?.data ? hydrateProjectState(step2Res.data) : stateRef.current);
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
      !mobilePreviewOpen &&
      !publishDialogMode &&
      !blockToRemove &&
      !mediaToDelete &&
      !pickerBlockId &&
      !showCancelConfirm &&
      !shortcutsOpen &&
      !mobileDrawer,
    blockMutationsDisabled: blockMutationsDisabled || partialSavePending,
    saveDisabled: isSaving || isMediaBusy,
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
    onUndo: handleUndo,
    onRedo: handleRedo,
    onToggleShortcuts: () => setShortcutsOpen((prev) => !prev),
    onTogglePreview: () => {
      if (isDesktopScreen()) {
        setPreviewOpen((prev) => !prev);
      } else {
        setMobilePreviewOpen((cur) => !cur);
      }
    },
    onToggleLibrary: handleToggleLibrary,
    onToggleInspector: handleToggleInspector,
    onSwitchInspectorTab: (tabIndex) => {
      const tabs = ['block', 'project', 'theme', 'media'];
      const targetTab = tabs[tabIndex];
      if (!targetTab) return;
      if (isDesktopScreen()) {
        setQueryParams(
          { tab: targetTab, ...(focusMode ? { focus: null } : {}) },
          { history: 'push' }
        );
        setDesktopInspectorOpen(true);
      } else {
        setMobileDrawer(null);
        setMobilePreviewOpen(false);
        setQueryParams(
          { panel: 'inspector', tab: targetTab },
          { history: 'replace' }
        );
      }
    },
  });

  // ── Inspector Slots (Single Instance, Preserving All Existing Controls) ─────
  const projectSlot = (
    <ProjectSettingsInspector
      state={state}
      setState={safeSetMetadataState}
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
      onChangeTheme={(nextTheme) => {
        if (!canMutateMetadata()) return;
        applyNextState(
          (prev) => ({ ...prev, theme_settings: nextTheme }),
          { actionId: 'theme_edit', groupKey: 'theme' }
        );
      }}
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
        if (!canMutateMetadata()) return;
        setThumbnailFile(null);
        setThumbnailPreview(persistedThumbnail?.url || null);
      }}
      onUploadGalleryFiles={handleUploadGalleryFiles}
      onReorderGalleryItem={async (itemId, delta, isFiltered = false) => {
        if (
          !canMutateMetadata() ||
          mediaLockRef.current ||
          isMediaBusy
        ) {
          return;
        }
        const nextIds = buildReorderedGalleryIds(liveGallery, itemId, delta, {
          isFiltered,
        });
        if (!nextIds) return;
        mediaLockRef.current = true;
        try {
          await reorderMedia.mutateAsync(nextIds);
          toast.success(t.builder.media.reorderSuccess);
        } catch (err) {
          toast.error(err?.message || t.builder.media.reorderFailed);
        } finally {
          mediaLockRef.current = false;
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
      className="flex min-h-0 flex-1 flex-col gap-2 lg:h-full lg:gap-3"
    >
      {/* Warnings & Errors Banner */}
      {(partialSavePending ||
        hasUnsupportedWarning ||
        hasUnresolvedMediaWarning ||
        formError ||
        validationSummary.total > 0) && (
          <div className="max-h-36 shrink-0 space-y-2 overflow-y-auto lg:max-h-none lg:overflow-visible">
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
      <div
        onContextMenu={(e) => {
          if (shouldSuppressBuilderContextMenu(e.target, { readOnly: mobilePreviewOpen })) {
            e.preventDefault();
          }
        }}
        className="-mx-3 -mt-2 -mb-3 flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0B0E0B] sm:-mx-4 sm:-mb-4 lg:mx-0 lg:mt-0 lg:mb-0 lg:gap-3 lg:bg-transparent"
      >
        <div className={mobilePreviewOpen ? 'hidden shrink-0 lg:block' : 'shrink-0'}>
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
            libraryOpen={effectiveLibraryOpen}
            inspectorOpen={effectiveInspectorOpen}
            mobilePanel={mobilePanel}
            previewOpen={previewOpen || mobilePreviewOpen}
            onToggleLibrary={handleToggleLibrary}
            onToggleInspector={handleToggleInspector}
            onPreviewClick={() => {
              if (isDesktopScreen()) {
                setPreviewOpen(true);
              } else {
                handleMobileTabChange('preview');
              }
            }}
            onShortcutsClick={() => setShortcutsOpen(true)}
            canUndo={canUndo}
            canRedo={canRedo}
            historyDisabled={blockMutationsDisabled || partialSavePending}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onCancelClick={handleCancelClick}
            onBackClick={handleBackNavigation}
            onSaveDraft={() => handleSave(false, 'draft')}
            onOpenPublish={() => setPublishDialogMode('publish')}
            onSaveChanges={() => handleSave(true, 'changes')}
            onOpenUnpublish={() => setPublishDialogMode('unpublish')}
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row lg:gap-3">
          {mobilePreviewOpen && (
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
              onClose={() => setMobilePreviewOpen(false)}
              t={t}
            />
          )}

          {/* Single BuilderLeftPanel instance: desktop rail OR mobile/tablet tab (< lg) */}
          <div
            className={
              !mobilePreviewOpen && mobilePanel === 'blocks'
                ? effectiveLibraryOpen
                  ? 'flex min-h-0 flex-1 flex-col p-3 lg:h-full lg:w-64 lg:flex-none lg:shrink-0 lg:p-0 xl:w-72'
                  : 'flex min-h-0 flex-1 flex-col p-3 lg:hidden'
                : effectiveLibraryOpen
                  ? 'hidden lg:flex lg:h-full lg:min-h-0 lg:w-64 lg:shrink-0 lg:flex-col lg:p-0 xl:w-72'
                  : 'hidden'
            }
          >
            <BuilderLeftPanel
              activeTab={libraryTab}
              onTabChange={setLibraryTab}
              blocks={state.blocks}
              selectedBlockId={selectedBlockId}
              editingLang={activeTab}
              blockMutationsDisabled={blockMutationsDisabled}
              insertIndex={insertIndex}
              onClearInsertIndex={() => setInsertIndex(null)}
              onAddBlock={handleAddBlock}
              onSelectBlock={handleSelectBlockFromOutline}
              onReorderBlockByIds={handleReorderBlockByIds}
              openContextMenuBlockId={contextMenu?.blockId ?? null}
              openContextMenuOrigin={contextMenu?.originPanel ?? null}
              contextMenuId={contextMenuId}
              onOpenContextMenu={handleOpenContextMenu}
              onClose={() => {
                setMobileDrawer(null);
                if (isDesktopScreen()) {
                  setDesktopLibraryOpen(false);
                } else {
                  setQueryParam('panel', 'canvas', { history: 'push' });
                }
              }}
            />
          </div>

          <div
            className={
              !mobilePreviewOpen && mobilePanel === 'canvas'
                ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5 lg:p-0'
                : 'hidden lg:flex lg:min-h-0 lg:min-w-0 lg:flex-1 lg:flex-col lg:overflow-hidden'
            }
          >
            <BuilderCanvas
              blocks={state.blocks}
              selectedBlockId={selectedBlockId}
              viewport={viewport}
              zoomParam={zoomParam}
              onZoomChange={setZoomParam}
              isFocusMode={effectiveFocusMode}
              onToggleFocusMode={() => setFocusMode(!focusMode)}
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
              isSaving={isSaving}
              isMediaBusy={isMediaBusy}
              hasUnsupportedBlocks={liveValidation.hasUnsupportedBlocks}
              partialSavePending={partialSavePending}
              isNew={isNew && !createdProjectId}
              isUploading={uploadGallery.isPending}
              uploadingBlockId={uploadingBlockId}
              scrollRequest={scrollRequest}
              isCanvasVisible={!isMobileViewport || (!mobilePreviewOpen && mobilePanel === 'canvas')}
              onOpenContextMenu={handleOpenContextMenu}
              openContextMenuBlockId={contextMenu?.blockId ?? null}
              openContextMenuOrigin={contextMenu?.originPanel ?? null}
              contextMenuId={contextMenuId}
              onSelectBlock={(id) => {
                setQueryParams({ tab: 'block', block: id }, { history: 'push' });
                if (isDesktopScreen() && !focusMode) {
                  setDesktopInspectorOpen(true);
                }
              }}
              onMoveBlock={handleMoveBlock}
              onMoveBlockById={handleMoveBlockById}
              onDuplicateBlock={handleDuplicateBlock}
              onDuplicateBlockById={handleDuplicateBlockById}
              onRequestRemoveBlock={handleRequestRemoveBlock}
              onRequestRemoveBlockById={handleRequestRemoveBlockById}
              onQuickAddBlock={handleAddBlock}
              onQuickInsertBlock={handleQuickInsertBlock}
              onInsertBlockRelative={handleInsertBlockRelative}
              onInsertAtIndex={(idx) => openLibraryForInsertion(idx)}
              onReorderBlock={handleReorderBlock}
              onDropLibraryBlock={handleAddBlock}
              onDropMediaOnBlock={handleDropMediaOnBlock}
              onOpenPickerForBlock={handleOpenPickerForBlock}
              onUploadFilesToBlock={handleUploadFilesToBlock}
              onMoveBlockMedia={handleBlockMoveMedia}
              onRemoveBlockMedia={handleBlockRemoveMedia}
              onOpenBlockSettings={(id) => {
                setMobileDrawer(null);
                setMobilePreviewOpen(false);
                if (isDesktopScreen()) {
                  setQueryParams(
                    { tab: 'block', block: id, ...(focusMode ? { focus: null } : {}) },
                    { history: 'push' }
                  );
                  setDesktopInspectorOpen(true);
                } else {
                  setQueryParams(
                    { panel: 'inspector', tab: 'block', block: id },
                    { history: 'push' }
                  );
                }
              }}
            />
          </div>

          {/* Single BuilderInspector instance: desktop rail OR mobile/tablet tab (< lg) */}
          <div
            className={
              !mobilePreviewOpen && mobilePanel === 'inspector'
                ? effectiveInspectorOpen
                  ? 'flex min-h-0 flex-1 flex-col p-3 lg:h-full lg:w-80 lg:flex-none lg:shrink-0 lg:p-0 xl:w-96'
                  : 'flex min-h-0 flex-1 flex-col p-3 lg:hidden'
                : effectiveInspectorOpen
                  ? 'hidden lg:flex lg:h-full lg:min-h-0 lg:w-80 lg:shrink-0 lg:flex-col lg:p-0 xl:w-96'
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
                if (isDesktopScreen()) {
                  setDesktopInspectorOpen(false);
                } else {
                  setQueryParam('panel', 'canvas', { history: 'push' });
                }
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
          activeTab={mobilePanel}
          previewOpen={previewOpen || mobilePreviewOpen}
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
              if (isDesktopScreen() && !focusMode) {
                setDesktopInspectorOpen(true);
              }
            }}
            onAddClick={() => openLibraryForInsertion(null)}
          />
        </div>

        <BlockContextMenu
          id={contextMenuId}
          isOpen={
            Boolean(contextMenu) &&
            !mobilePreviewOpen &&
            !previewOpen &&
            !publishDialogMode &&
            !blockToRemove &&
            !mediaToDelete &&
            !pickerBlockId &&
            !showCancelConfirm &&
            !shortcutsOpen
          }
          blockId={contextMenu?.blockId ?? null}
          blocks={state.blocks}
          anchor={contextMenu?.anchor ?? null}
          triggerRef={contextMenuTriggerRef}
          focusRestoreRef={contextMenuFocusRestoreRef}
          isRtl={isRtl}
          isMobile={isMobileViewport}
          labels={
            ws.contextMenu || {
              moreActions: isRtl ? 'خيارات إضافية' : 'More actions',
              blockActions: isRtl ? 'إجراءات البلوك' : 'Block actions',
              editSettings: isRtl ? 'تعديل الإعدادات' : 'Edit settings',
              duplicate: ws.duplicateBlock || (isRtl ? 'تكرار البلوك' : 'Duplicate block'),
              moveUp: ws.moveEarlier || (isRtl ? 'تحريك لأعلى' : 'Move up'),
              moveDown: ws.moveLater || (isRtl ? 'تحريك لأسفل' : 'Move down'),
              insertAbove: isRtl ? 'إدراج بالأعلى' : 'Insert above',
              insertBelow: isRtl ? 'إدراج بالأسفل' : 'Insert below',
              deleteBlock: ws.removeBlock || (isRtl ? 'حذف البلوك' : 'Delete block'),
              chooseBlockType: isRtl ? 'اختر نوع البلوك' : 'Choose block type',
              back: isRtl ? 'رجوع' : 'Back',
            }
          }
          blockIcons={BLOCK_ICONS}
          blockMutationsDisabled={blockMutationsDisabled}
          isSaving={isSaving}
          isMediaBusy={isMediaBusy}
          hasUnsupportedBlocks={liveValidation.hasUnsupportedBlocks}
          partialSavePending={partialSavePending}
          onClose={handleCloseContextMenu}
          onEditSettings={(id) => {
            setMobileDrawer(null);
            setMobilePreviewOpen(false);
            if (isDesktopScreen()) {
              setQueryParams(
                { tab: 'block', block: id, ...(focusMode ? { focus: null } : {}) },
                { history: 'push' }
              );
              setDesktopInspectorOpen(true);
            } else {
              setQueryParams(
                { panel: 'inspector', tab: 'block', block: id },
                { history: 'push' }
              );
            }
          }}
          onDuplicateBlock={handleDuplicateBlockById}
          onMoveBlock={handleMoveBlockById}
          onInsertBlock={handleInsertBlockRelative}
          onRequestDelete={handleRequestRemoveBlockById}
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
      liveGallery={Array.isArray(project?.gallery) ? project.gallery : null}
      isFetchingProject={isFetchingProject}
      onRefetchProject={refetchProject}
    />
  );
}
