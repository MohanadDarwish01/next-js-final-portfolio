import test from 'node:test';
import assert from 'node:assert/strict';

import { createEmptyBlock } from '../blockRegistry.js';
import { buildProjectJsonPayload } from '../builderSerializer.js';
import { isValidEmbedUrl, validateProjectState } from '../builderValidation.js';
import { computeIsDirty, createInitialBuilderControl } from '../useBuilderState.js';
import {
  isInteractiveBlockType,
  updateBlockContent,
  updateBlockEmbedUrl,
} from '../blockMutations.js';
import { inspectEmbedUrl } from '../shared/embedUtils.js';

function makeValidState(blocks = []) {
  return {
    project_category_id: '1',
    slug: 'embed-test',
    title: { en: 'Title', ar: 'عنوان' },
    description: { en: 'Desc', ar: 'وصف' },
    category_label: { en: 'Cat', ar: 'تصنيف' },
    tags: { en: ['ui'], ar: ['واجهة'] },
    chapters: [],
    blocks,
  };
}

test('isInteractiveBlockType recognizes exactly video_embed and prototype_embed', () => {
  assert.equal(isInteractiveBlockType('video_embed'), true);
  assert.equal(isInteractiveBlockType('prototype_embed'), true);
  assert.equal(isInteractiveBlockType('full_image'), false);
  assert.equal(isInteractiveBlockType('heading_text'), false);
  assert.equal(isInteractiveBlockType('divider'), false);
});

test('YouTube URL normalization supports watch, youtu.be, shorts, embed, safe start time, and strips autoplay', () => {
  const watch = inspectEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s&autoplay=1', 'video_embed');
  assert.equal(watch.valid, true);
  assert.equal(watch.provider, 'youtube');
  assert.equal(watch.formatSupported, true);
  assert.equal(watch.previewUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=90');
  assert.equal(watch.canNormalize, true);

  const shortShare = inspectEmbedUrl('https://youtu.be/dQw4w9WgXcQ?t=45', 'video_embed');
  assert.equal(shortShare.previewUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=45');

  const shorts = inspectEmbedUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ', 'video_embed');
  assert.equal(shorts.previewUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');

  const embedAutoplay = inspectEmbedUrl('https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', 'video_embed');
  assert.equal(embedAutoplay.previewUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');
});

test('Vimeo URL normalization supports video, unlisted hash, player, channels, groups, and strips autoplay', () => {
  const standard = inspectEmbedUrl('https://vimeo.com/123456789?autoplay=1', 'video_embed');
  assert.equal(standard.valid, true);
  assert.equal(standard.provider, 'vimeo');
  assert.equal(standard.previewUrl, 'https://player.vimeo.com/video/123456789');

  const unlistedPath = inspectEmbedUrl('https://vimeo.com/123456789/abc123def', 'video_embed');
  assert.equal(unlistedPath.previewUrl, 'https://player.vimeo.com/video/123456789?h=abc123def');

  const player = inspectEmbedUrl('https://player.vimeo.com/video/123456789?h=xyz789ab&autoplay=1', 'video_embed');
  assert.equal(player.previewUrl, 'https://player.vimeo.com/video/123456789?h=xyz789ab');

  const channel = inspectEmbedUrl('https://vimeo.com/channels/staffpicks/123456789', 'video_embed');
  assert.equal(channel.previewUrl, 'https://player.vimeo.com/video/123456789');
});

test('Unsupported provider paths do not fall back to arbitrary iframe rendering', () => {
  const ytChannel = inspectEmbedUrl('https://www.youtube.com/channel/UC1234567890', 'video_embed');
  assert.equal(ytChannel.valid, true);
  assert.equal(ytChannel.persistedValid, true);
  assert.equal(ytChannel.formatSupported, false);
  assert.equal(ytChannel.externalOnly, true);
  assert.equal(ytChannel.previewUrl, null);

  const vimeoWeird = inspectEmbedUrl('https://vimeo.com/user123/456789', 'video_embed');
  assert.equal(vimeoWeird.valid, true);
  assert.equal(vimeoWeird.formatSupported, false);
  assert.equal(vimeoWeird.externalOnly, true);
  assert.equal(vimeoWeird.previewUrl, null);

  const figmaPricing = inspectEmbedUrl('https://www.figma.com/pricing', 'prototype_embed');
  assert.equal(figmaPricing.valid, true);
  assert.equal(figmaPricing.formatSupported, false);
  assert.equal(figmaPricing.externalOnly, true);
  assert.equal(figmaPricing.previewUrl, null);
});

test('Figma URL validation checks nested embed URLs and rejects external or recursive wrappers', () => {
  const fileUrl = inspectEmbedUrl('https://www.figma.com/design/abc123XYZ/Portfolio-System', 'prototype_embed');
  assert.equal(fileUrl.valid, true);
  assert.equal(fileUrl.provider, 'figma');
  assert.equal(fileUrl.formatSupported, true);
  assert.equal(fileUrl.previewUrl.startsWith('https://www.figma.com/embed?embed_host=share&url='), true);

  const validWrapper = inspectEmbedUrl(
    'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2Fabc123%2FDemo',
    'prototype_embed'
  );
  assert.equal(validWrapper.valid, true);
  assert.equal(validWrapper.formatSupported, true);

  const externalWrapper = inspectEmbedUrl(
    'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fevil.example.com%2Fphish',
    'prototype_embed'
  );
  assert.equal(externalWrapper.valid, false);
  assert.equal(externalWrapper.errorCode, 'INVALID_NESTED_FIGMA_URL');
  assert.equal(externalWrapper.previewUrl, null);

  const recursiveWrapper = inspectEmbedUrl(
    'https://www.figma.com/embed?url=https%3A%2F%2Fwww.figma.com%2Fembed%3Furl%3Dhttps%3A%2F%2Fwww.figma.com%2Ffile%2F123',
    'prototype_embed'
  );
  assert.equal(recursiveWrapper.valid, false);
  assert.equal(recursiveWrapper.errorCode, 'INVALID_NESTED_FIGMA_URL');
});

test('inspectEmbedUrl rejects unsafe schemes, credentials, custom ports, deceptive hosts, markup, and >500 chars', () => {
  assert.equal(inspectEmbedUrl('http://www.youtube.com/watch?v=dQw4w9WgXcQ').errorCode, 'HTTPS_REQUIRED');
  assert.equal(inspectEmbedUrl('https://user:pass@www.youtube.com/watch?v=dQw4w9WgXcQ').errorCode, 'CREDENTIALS_NOT_ALLOWED');
  assert.equal(inspectEmbedUrl('https://www.youtube.com:8443/embed/dQw4w9WgXcQ').errorCode, 'PORT_NOT_ALLOWED');
  assert.equal(inspectEmbedUrl('https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ').errorCode, 'HOST_NOT_ALLOWED');
  assert.equal(inspectEmbedUrl('https://youtube-nocookie.com/embed/dQw4w9WgXcQ').errorCode, 'HOST_NOT_ALLOWED');
  assert.equal(inspectEmbedUrl('https://embed.figma.com/design/123').errorCode, 'HOST_NOT_ALLOWED');
  assert.equal(inspectEmbedUrl('<iframe src="https://youtube.com"></iframe>').errorCode, 'UNSAFE_MARKUP');
  assert.equal(inspectEmbedUrl('javascript:alert(1)').errorCode, 'UNSAFE_MARKUP');

  const exact500 = `https://www.youtube.com/embed/dQw4w9WgXcQ?x=${'a'.repeat(500 - 44)}`;
  assert.equal(exact500.length, 500);
  assert.equal(inspectEmbedUrl(exact500).valid, true);

  const over500 = `${exact500}b`;
  assert.equal(over500.length, 501);
  assert.equal(inspectEmbedUrl(over500).errorCode, 'URL_TOO_LONG');
});

test('Provider mismatch detection flags cross-provider URLs without rejecting backend persistence', () => {
  const figmaInVideo = inspectEmbedUrl('https://www.figma.com/file/abc123/Demo', 'video_embed');
  assert.equal(figmaInVideo.valid, true);
  assert.equal(figmaInVideo.providerMismatch, true);

  const ytInProto = inspectEmbedUrl('https://youtu.be/dQw4w9WgXcQ', 'prototype_embed');
  assert.equal(ytInProto.valid, true);
  assert.equal(ytInProto.providerMismatch, true);
});

test('updateBlockEmbedUrl enforces block type, unsupported lock, no-op stability, and nullable clearing', () => {
  const videoBlock = {
    ...createEmptyBlock('video_embed', 0),
    customProp: 'keep-me',
    content: {
      en: { title: 'Demo EN', caption: 'Cap EN' },
      ar: { title: 'عرض', caption: 'وصف' },
    },
  };
  const imageBlock = createEmptyBlock('full_image', 1);
  const initialBlocks = [videoBlock, imageBlock];

  // Rejects non-interactive block
  const ignoredNonInteractive = updateBlockEmbedUrl(initialBlocks, imageBlock.id, 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(ignoredNonInteractive, initialBlocks);

  // Respects unsupported-block lock
  const locked = updateBlockEmbedUrl(initialBlocks, videoBlock.id, 'https://youtu.be/dQw4w9WgXcQ', {
    hasUnsupportedBlocks: true,
  });
  assert.equal(locked, initialBlocks);

  // Updates immutably and preserves unknown props & bilingual content
  const withUrl = updateBlockEmbedUrl(initialBlocks, videoBlock.id, '  https://youtu.be/dQw4w9WgXcQ  ');
  assert.equal(videoBlock.embedUrl, null);
  assert.equal(withUrl[0].embedUrl, 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(withUrl[0].customProp, 'keep-me');
  assert.equal(withUrl[0].content.ar.title, 'عرض');

  // No-op returns exact same array reference
  assert.equal(updateBlockEmbedUrl(withUrl, videoBlock.id, 'https://youtu.be/dQw4w9WgXcQ'), withUrl);

  // Empty/whitespace clears to null
  const cleared = updateBlockEmbedUrl(withUrl, videoBlock.id, '   ');
  assert.equal(cleared[0].embedUrl, null);
});

test('Save-time validation, JSON serialization, and dirty-state tracking for interactive blocks', () => {
  assert.equal(isValidEmbedUrl('https://www.figma.com/embed?url=https://evil.com/x'), false);

  const protoBlock = {
    ...createEmptyBlock('prototype_embed', 0),
    embedUrl: 'https://www.figma.com/file/abc123/App',
  };
  const badBlock = {
    ...createEmptyBlock('video_embed', 1),
    embedUrl: 'https://www.youtube.com:8443/embed/dQw4w9WgXcQ',
  };

  // Newly introduced invalid URL blocks save
  const invalidSave = validateProjectState(makeValidState([protoBlock, badBlock]));
  assert.equal(invalidSave.valid, false);
  assert.equal(invalidSave.errors['blocks.1.embedUrl'], 'INVALID_EMBED_URL');

  // Untouched legacy invalid URL warns instead of blocking unrelated saves
  const legacyKey = `${badBlock.id}:${badBlock.embedUrl}`;
  const legacySave = validateProjectState(makeValidState([protoBlock, badBlock]), null, {
    initialInvalidEmbedKeys: new Set([legacyKey]),
  });
  assert.equal(legacySave.valid, true);
  assert.equal(legacySave.warnings.some((w) => w.code === 'LEGACY_INVALID_EMBED_URL'), true);

  // Serialization & dirty-state tracking
  const rawProject = makeValidState([createEmptyBlock('video_embed', 0), createEmptyBlock('prototype_embed', 1)]);
  const control = createInitialBuilderControl(rawProject, { isNew: false });
  assert.equal(computeIsDirty(control.state, control.savedSnapshot, null), false);

  const editedBlocks = updateBlockEmbedUrl(control.state.blocks, control.state.blocks[0].id, 'https://youtu.be/dQw4w9WgXcQ');
  const nextBlocks = updateBlockContent(editedBlocks, control.state.blocks[1].id, 'en', { title: 'Interactive Flow' });
  const nextState = { ...control.state, blocks: nextBlocks };
  assert.equal(computeIsDirty(nextState, control.savedSnapshot, null), true);

  const payload = buildProjectJsonPayload(nextState);
  assert.equal(payload.blocks[0].embedUrl, 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(payload.blocks[1].content.en.title, 'Interactive Flow');
  assert.equal(payload.blocks[1].embedUrl, null);
});
