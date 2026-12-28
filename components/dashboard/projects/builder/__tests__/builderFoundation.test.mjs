import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SUPPORTED_BLOCK_TYPES,
  PUBLIC_ROADMAP_BLOCKS,
  createEmptyBlock,
  createBlockId,
  isSupportedBlockType,
  getBlockDefinition,
} from '../blockRegistry.js';
import {
  hydrateProjectState,
  extractServerMetadata,
  buildProjectJsonPayload,
  buildProjectFormDataPayload,
  buildStateSnapshot,
  detectMultipartUnsupportedValues,
  planProjectSave,
} from '../builderSerializer.js';
import {
  validateProjectState,
  validateImageFile,
  isValidEmbedUrl,
  containsUnsafeHtml,
  findUnresolvedMediaReferences,
  findBlocksReferencingMedia,
  findChaptersReferencingMediaUrl,
  formatValidationError,
} from '../builderValidation.js';
import {
  createInitialBuilderControl,
  computeIsDirty,
  resolveSaveTarget,
} from '../useBuilderState.js';
import {
  insertBlockAt,
  moveBlockAt,
  duplicateBlockAt,
  removeBlockById,
  createNavigationGuardController,
} from '../blockMutations.js';

function makeValidRawProject(overrides = {}) {
  return {
    id: 42,
    project_category_id: 2,
    slug: 'demo-project',
    template_type: 'case_study',
    category_label: { en: 'Web', ar: 'ويب' },
    title: { en: 'Demo', ar: 'تجربة' },
    description: { en: 'Desc', ar: 'وصف' },
    content: { en: 'Body', ar: 'محتوى' },
    quote: { en: 'Great work', ar: 'عمل رائع' },
    quote_author: 'Ali',
    quote_author_role: { en: 'CEO', ar: 'مدير' },
    metrics: { en: ['+50%'], ar: ['+50%'] },
    tags: { en: ['React'], ar: ['ريأكت'] },
    client_name: { en: 'Acme', ar: 'أكمي' },
    project_year: '2026',
    live_url: 'https://example.com',
    github_url: '',
    featured: false,
    is_published: true,
    chapters: [
      {
        id: 'ch-1',
        order: 1,
        title: { en: 'Intro', ar: 'مقدمة' },
        body: { en: 'Text', ar: 'نص' },
        media: ['https://cdn.example.com/ch1.png'],
      },
    ],
    blocks: [],
    theme_settings: {
      accentColor: '#b6f04a',
      coverOverlay: 0.4,
      showToc: true,
      customFontScale: 'lg',
    },
    updated_at: '2026-12-26T10:00:00Z',
    custom_readonly_flag: 'do-not-send',
    ...overrides,
  };
}

// ── 1. Block Registry ────────────────────────────────────────────────────────

test('Block registry exposes exactly 10 verified backend block types and 19 roadmap blocks', () => {
  assert.equal(SUPPORTED_BLOCK_TYPES.length, 10);
  assert.equal(PUBLIC_ROADMAP_BLOCKS.length, 19);
});

test('Registry lookups reject inherited Object.prototype keys', () => {
  assert.equal(isSupportedBlockType('toString'), false);
  assert.equal(isSupportedBlockType('constructor'), false);
  assert.equal(isSupportedBlockType('__proto__'), false);
  assert.equal(getBlockDefinition('toString'), null);
  assert.equal(getBlockDefinition('constructor'), null);
});

test('Default block creation uses unique IDs and valid null bgColor/embedUrl', () => {
  const b1 = createEmptyBlock('heading_text', 0);
  const b2 = createEmptyBlock('heading_text', 1);
  assert.notEqual(b1.id, b2.id);
  assert.equal(b1.layout.bgColor, null);
  assert.equal(b1.embedUrl, null);
  assert.equal(createBlockId() !== createBlockId(), true);
});

// ── 2. Serialization & Server Data Preservation ──────────────────────────────

test('JSON payload preserves quote, metrics, bilingual fields, chapters.media, and additional theme_settings', () => {
  const raw = makeValidRawProject();
  const state = hydrateProjectState(raw);
  const payload = buildProjectJsonPayload(state);

  assert.equal(payload.quote.en, 'Great work');
  assert.equal(payload.quote_author, 'Ali');
  assert.deepEqual(payload.metrics.en, ['+50%']);
  assert.deepEqual(payload.chapters[0].media, ['https://cdn.example.com/ch1.png']);
  assert.equal(payload.theme_settings.customFontScale, 'lg');
});

test('Hydration preserves null theme_settings as null without inventing defaults', () => {
  const state = hydrateProjectState(makeValidRawProject({ theme_settings: null }));
  assert.equal(state.theme_settings, null);
  const payload = buildProjectJsonPayload(state);
  assert.equal(payload.theme_settings, null);
});

test('Read-only and unknown server fields are excluded from write payloads', () => {
  const raw = makeValidRawProject();
  const meta = extractServerMetadata(raw);
  assert.equal(meta.custom_readonly_flag, 'do-not-send');
  assert.equal(meta.updated_at, '2026-12-26T10:00:00Z');

  const state = hydrateProjectState(raw);
  const payload = buildProjectJsonPayload(state);
  assert.equal('id' in payload, false);
  assert.equal('updated_at' in payload, false);
  assert.equal('custom_readonly_flag' in payload, false);
});

test('Explicit null vs omitted fields vs empty arrays in JSON payload', () => {
  const state = hydrateProjectState(
    makeValidRawProject({
      quote_author: '',
      live_url: '',
      metrics: { en: [], ar: [] },
      blocks: [createEmptyBlock('heading_text', 0)],
    })
  );

  const metaOnly = buildProjectJsonPayload(state, { includeBlocks: false, includeTheme: false });
  assert.equal('blocks' in metaOnly, false);
  assert.equal('theme_settings' in metaOnly, false);
  assert.equal(metaOnly.quote_author, null);
  assert.equal(metaOnly.live_url, null);
  assert.deepEqual(metaOnly.metrics.en, []);
});

test('Multipart FormData encodes booleans as "1"/"0", serializes chapter media, and omits blocks/theme', () => {
  const state = hydrateProjectState(
    makeValidRawProject({
      featured: true,
      is_published: false,
      blocks: [createEmptyBlock('heading_text', 0)],
    })
  );

  const fd = buildProjectFormDataPayload(state, null);
  assert.equal(fd.get('featured'), '1');
  assert.equal(fd.get('is_published'), '0');
  assert.equal(fd.get('chapters[0][media][0]'), 'https://cdn.example.com/ch1.png');
  assert.equal(fd.get('blocks'), null);
  assert.equal(fd.get('theme_settings'), null);
});

test('Multipart unsupported-value detection and two-step save planning', () => {
  const baseline = hydrateProjectState(makeValidRawProject({ blocks: [], theme_settings: null }));
  const withBlock = hydrateProjectState(
    makeValidRawProject({ blocks: [createEmptyBlock('heading_text', 0)], theme_settings: null })
  );

  assert.equal(detectMultipartUnsupportedValues(baseline, baseline).unsupported, false);
  assert.equal(detectMultipartUnsupportedValues(withBlock, baseline).unsupported, true);

  const fakeFile = { name: 'cover.png', type: 'image/png', size: 1024 };
  const newPlan = planProjectSave({ isNew: true, state: withBlock, thumbnailFile: fakeFile });
  assert.equal(newPlan.strategy, 'create_json_then_thumbnail');

  const existingPlan = planProjectSave({
    isNew: false,
    state: withBlock,
    baselineState: baseline,
    thumbnailFile: fakeFile,
  });
  assert.equal(existingPlan.strategy, 'multipart_thumbnail_then_json');
});

// ── 3. State Lifecycle ───────────────────────────────────────────────────────

test('Pure state initialization, dirty tracking (including thumbnailFile), and snapshot checks', () => {
  const raw = makeValidRawProject();
  const control = createInitialBuilderControl(raw);
  assert.equal(control.createdProjectId, 42);
  assert.equal(computeIsDirty(control.state, control.savedSnapshot, null), false);

  // Thumbnail-only dirty state
  const fakeFile = { name: 'thumb.png', type: 'image/png', size: 500 };
  assert.equal(computeIsDirty(control.state, control.savedSnapshot, fakeFile), true);

  // Metadata edit dirty state
  const edited = { ...control.state, title: { en: 'Changed', ar: 'تجربة' } };
  assert.equal(computeIsDirty(edited, control.savedSnapshot, null), true);
  assert.notEqual(buildStateSnapshot(edited), control.savedSnapshot);
});

// ── 4. Validation & Media Protection ─────────────────────────────────────────

test('Validation detects duplicate block IDs, invalid layout enums, invalid bgColor, and unsafe HTML', () => {
  const state = hydrateProjectState(
    makeValidRawProject({
      blocks: [
        {
          id: 'dup-1',
          type: 'heading_text',
          order: 0,
          layout: { width: 'wide', align: 'middle', ratio: '9/16', gap: 'xl', bgColor: 'red' },
          content: { en: { heading: '<script>alert(1)</script>' }, ar: {} },
          mediaIds: [],
        },
        {
          id: 'dup-1',
          type: 'video_embed',
          order: -1,
          layout: {},
          content: { en: {}, ar: {} },
          mediaIds: [0],
          embedUrl: 'http://evil.example.com/v',
        },
      ],
    })
  );

  const res = validateProjectState(state, new Set([1, 2]));
  assert.equal(res.valid, false);
  assert.equal(res.errors['blocks.1.id'], 'DUPLICATE_BLOCK_ID');
  assert.equal(res.errors['blocks.0.layout.width'], 'INVALID_LAYOUT_ENUM');
  assert.equal(res.errors['blocks.0.layout.bgColor'], 'INVALID_HEX');
  assert.equal(res.errors['blocks.0.content'], 'UNSAFE_HTML');
  assert.equal(res.errors['blocks.1.order'], 'INVALID_ORDER');
  assert.equal(res.errors['blocks.1.mediaIds'], 'INVALID_MEDIA_ID');
  assert.equal(res.errors['blocks.1.embedUrl'], 'INVALID_EMBED_URL');
  assert.equal(formatValidationError('INVALID_HEX', null).includes('hex'), true);
});

test('Unknown blocks: existing unsupported blocks warn without blocking; newly added unsupported blocks error', () => {
  const state = hydrateProjectState(
    makeValidRawProject({
      blocks: [
        { id: 'legacy-1', type: 'social_campaign', order: 0, layout: {}, content: { en: {}, ar: {} }, mediaIds: [] },
      ],
    })
  );

  const existingRes = validateProjectState(state, new Set(), {
    initialUnsupportedBlockIds: new Set(['legacy-1']),
  });
  assert.equal(existingRes.valid, true);
  assert.equal(existingRes.hasUnsupportedBlocks, true);
  assert.equal(existingRes.warnings[0].code, 'UNSUPPORTED_BLOCK_TYPE');

  const newRes = validateProjectState(state, new Set(), {
    initialUnsupportedBlockIds: new Set(),
  });
  assert.equal(newRes.valid, false);
  assert.equal(newRes.errors['blocks.0.type'], 'UNSUPPORTED_BLOCK_TYPE');
});

test('Media references: existing unresolved references warn without stripping; new invalid references error', () => {
  const state = hydrateProjectState(
    makeValidRawProject({
      blocks: [
        { id: 'b-1', type: 'full_image', order: 0, layout: {}, content: { en: {}, ar: {} }, mediaIds: [1, 999] },
      ],
    })
  );

  const existingRes = validateProjectState(state, new Set([1]), {
    initialUnresolvedMediaKeys: new Set(['b-1:999']),
  });
  assert.equal(existingRes.valid, true);
  assert.equal(existingRes.warnings[0].code, 'UNRESOLVED_MEDIA_REFERENCES');
  assert.deepEqual(state.blocks[0].mediaIds, [1, 999]);

  const newInvalidRes = validateProjectState(state, new Set([1]), {
    initialUnresolvedMediaKeys: new Set(),
  });
  assert.equal(newInvalidRes.valid, false);
  assert.equal(newInvalidRes.errors['blocks.0.mediaIds'], 'NEW_INVALID_MEDIA_REFERENCE');

  assert.equal(findUnresolvedMediaReferences(state.blocks, new Set([1])).length, 1);
});

test('Referenced media deletion protection detects blocks and chapters referencing media', () => {
  const blocks = [
    { id: 'b-1', type: 'full_image', mediaIds: [10] },
    { id: 'b-2', type: 'heading_text', mediaIds: [] },
  ];
  const chapters = [
    { id: 'ch-1', media: ['https://cdn.example.com/10.png'] },
  ];

  assert.equal(findBlocksReferencingMedia(blocks, 10).length, 1);
  assert.equal(findBlocksReferencingMedia(blocks, 99).length, 0);
  assert.equal(findChaptersReferencingMediaUrl(chapters, 'https://cdn.example.com/10.png').length, 1);
});

test('Embed URL allowlist and unsafe HTML checks', () => {
  assert.equal(containsUnsafeHtml({ heading: '<svg onload="alert(1)">' }), true);
  assert.equal(containsUnsafeHtml({ heading: 'javascript:void(0)' }), true);
  assert.equal(containsUnsafeHtml({ heading: 'Clean heading' }), false);

  assert.equal(isValidEmbedUrl('https://www.figma.com/embed?url=https://figma.com/file/1'), true);
  assert.equal(isValidEmbedUrl('https://youtu.be/dQw4w9WgXcQ'), true);
  assert.equal(isValidEmbedUrl('http://www.youtube.com/embed/abc'), false);
  assert.equal(isValidEmbedUrl('https://evil.example.com/embed'), false);
});

test('Image file validation enforces raster MIME types and 5 MB limit', () => {
  assert.equal(validateImageFile({ type: 'image/png', size: 1024 }).valid, true);
  assert.equal(validateImageFile({ type: 'image/svg+xml', size: 1024 }).code, 'INVALID_MIME');
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 6 * 1024 * 1024 }).code, 'FILE_TOO_LARGE');
});

// ── 5. Creation Session Lifecycle & Mutation Safety (Phase 6B.1) ────────────

test('New Project session initializes empty state and ignores any unrelated project object when isNew is true', () => {
  const existingDraft = makeValidRawProject({ id: 99, slug: 'existing-draft', is_published: false });
  const newControl = createInitialBuilderControl(existingDraft, { isNew: true });

  assert.equal(newControl.createdProjectId, null);
  assert.equal(newControl.partialSavePending, false);
  assert.equal(newControl.state.slug, '');
  assert.equal(newControl.state.title.en, '');
  assert.equal(newControl.state.is_published, false);
  assert.deepEqual(newControl.state.chapters, []);
  assert.deepEqual(newControl.state.blocks, []);
  assert.deepEqual(newControl.serverMeta, {});
  assert.equal(computeIsDirty(newControl.state, newControl.savedSnapshot, null), false);
});

test('resolveSaveTarget selects create for fresh New Project, recover_created for same-session retry, and update for existing project', () => {
  // Fresh New Project session
  const freshCreate = resolveSaveTarget({ isNew: true, projectId: 'new', createdProjectId: null });
  assert.equal(freshCreate.mode, 'create');
  assert.equal(freshCreate.isEffectiveNew, true);
  assert.equal(freshCreate.targetProjectId, null);

  // Partial-save retry within same creation session
  const partialRetry = resolveSaveTarget({ isNew: true, projectId: 'new', createdProjectId: 105 });
  assert.equal(partialRetry.mode, 'recover_created');
  assert.equal(partialRetry.isEffectiveNew, false);
  assert.equal(partialRetry.targetProjectId, 105);

  // Existing draft edit session
  const existingEdit = resolveSaveTarget({ isNew: false, projectId: '77', createdProjectId: null });
  assert.equal(existingEdit.mode, 'update');
  assert.equal(existingEdit.isEffectiveNew, false);
  assert.equal(existingEdit.targetProjectId, '77');
});

test('Multiple independent New Project sessions produce isolated clean states and never leak recovery IDs', () => {
  const sessionA = createInitialBuilderControl(null, { isNew: true });
  const sessionB = createInitialBuilderControl(null, { isNew: true });

  assert.equal(sessionA.createdProjectId, null);
  assert.equal(sessionB.createdProjectId, null);
  assert.notEqual(sessionA.state, sessionB.state);

  const planA = planProjectSave({ isNew: true, state: sessionA.state, thumbnailFile: null });
  const planB = planProjectSave({ isNew: true, state: sessionB.state, thumbnailFile: null });
  assert.equal(planA.strategy, 'single_json');
  assert.equal(planB.strategy, 'single_json');
});

// ── 6. Visual Builder Workspace Block Mutations & Navigation Guard (Phase 6C)

test('insertBlockAt inserts at selected index, normalizes sequential order, and enforces 60-block cap', () => {
  const b0 = createEmptyBlock('heading_text', 0);
  const b1 = createEmptyBlock('divider', 1);

  const mid = insertBlockAt([b0, b1], 'full_image', 1);
  assert.equal(mid.blockedReason, null);
  assert.equal(mid.blocks.length, 3);
  assert.equal(mid.blocks[1].type, 'full_image');
  assert.deepEqual(mid.blocks.map((b) => b.order), [0, 1, 2]);

  const sixty = Array.from({ length: 60 }, (_, i) => createEmptyBlock('divider', i));
  const capped = insertBlockAt(sixty, 'heading_text', 60);
  assert.equal(capped.insertedBlock, null);
  assert.equal(capped.blockedReason, 'MAX_BLOCKS_EXCEEDED');
  assert.equal(capped.blocks.length, 60);
});

test('duplicateBlockAt generates a new unique ID, deep-clones nested content, and preserves properties', () => {
  const orig = createEmptyBlock('heading_text', 0);
  orig.content.en.heading = 'Original Heading';
  orig.customMeta = { tag: 'preserve-me' };

  const res = duplicateBlockAt([orig], 0);
  assert.equal(res.blockedReason, null);
  assert.equal(res.blocks.length, 2);
  assert.notEqual(res.blocks[1].id, orig.id);
  assert.equal(res.blocks[1].customMeta.tag, 'preserve-me');

  // Mutating clone must NOT affect original
  res.blocks[1].content.en.heading = 'Mutated Clone';
  assert.equal(orig.content.en.heading, 'Original Heading');
});

test('moveBlockAt and removeBlockById reorder and re-index blocks cleanly', () => {
  const b0 = createEmptyBlock('heading_text', 0);
  const b1 = createEmptyBlock('full_image', 1);
  const b2 = createEmptyBlock('divider', 2);

  const moved = moveBlockAt([b0, b1, b2], 0, 2);
  assert.equal(moved.moved, true);
  assert.deepEqual(moved.blocks.map((b) => b.id), [b1.id, b2.id, b0.id]);
  assert.deepEqual(moved.blocks.map((b) => b.order), [0, 1, 2]);

  const removed = removeBlockById(moved.blocks, b2.id);
  assert.equal(removed.removed, true);
  assert.deepEqual(removed.blocks.map((b) => b.id), [b1.id, b0.id]);
  assert.deepEqual(removed.blocks.map((b) => b.order), [0, 1]);
});

test('Unknown block mutation protection locks insert, move, duplicate, and remove while preserving collection', () => {
  const unsupported = { id: 'legacy-1', type: 'social_campaign', order: 0, content: { en: {}, ar: {} } };
  const list = [unsupported];

  assert.equal(insertBlockAt(list, 'heading_text', 0, { hasUnsupportedBlocks: true }).blockedReason, 'UNSUPPORTED_BLOCKS_LOCKED');
  assert.equal(moveBlockAt(list, 0, 1, { hasUnsupportedBlocks: true }).blockedReason, 'UNSUPPORTED_BLOCKS_LOCKED');
  assert.equal(duplicateBlockAt(list, 0, { hasUnsupportedBlocks: true }).blockedReason, 'UNSUPPORTED_BLOCKS_LOCKED');
  assert.equal(removeBlockById(list, 'legacy-1', { hasUnsupportedBlocks: true }).blockedReason, 'UNSUPPORTED_BLOCKS_LOCKED');
  assert.equal(list.length, 1);
});

test('createNavigationGuardController handles registration, cleanup, modified clicks, same-route, and cancel', () => {
  const ctrl = createNavigationGuardController();
  assert.equal(ctrl.hasActiveGuard(), false);

  let prevented = false;
  const makeEvent = (extra = {}) => ({
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    button: 0,
    preventDefault() {
      prevented = true;
    },
    ...extra,
  });

  const unregister = ctrl.register(() => false);
  assert.equal(ctrl.hasActiveGuard(), true);

  // Same route does NOT prompt/prevent
  assert.equal(ctrl.confirm(makeEvent(), '/dashboard/projects/new', '/dashboard/projects/new'), true);
  assert.equal(prevented, false);

  // Modified click (Ctrl+click) does NOT prevent
  assert.equal(ctrl.confirm(makeEvent({ ctrlKey: true }), '/dashboard/projects', '/dashboard/projects/new'), true);
  assert.equal(prevented, false);

  // Normal click to different route when guard returns false prevents navigation
  assert.equal(ctrl.confirm(makeEvent(), '/dashboard/projects', '/dashboard/projects/new'), false);
  assert.equal(prevented, true);

  // Unregister cleans up guard
  unregister();
  assert.equal(ctrl.hasActiveGuard(), false);
});
