import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildValidationSummary,
  isPersistedPublished,
  resolvePublicationStatus,
  resolveSaveStatus,
} from '../shared/publicationUiUtils.js';

test('isPersistedPublished and resolvePublicationStatus preserve explicit false and reject string false/"0"', () => {
  assert.equal(isPersistedPublished(false), false);
  assert.equal(isPersistedPublished('0'), false);
  assert.equal(isPersistedPublished('false'), false);
  assert.equal(isPersistedPublished(0), false);
  assert.equal(isPersistedPublished(true), true);
  assert.equal(isPersistedPublished(1), true);
  assert.equal(isPersistedPublished('1'), true);

  assert.equal(
    resolvePublicationStatus({ isNew: true, createdProjectId: null, baselineIsPublished: false }),
    'new'
  );
  assert.equal(
    resolvePublicationStatus({ isNew: true, createdProjectId: 42, baselineIsPublished: false }),
    'draft'
  );
  assert.equal(
    resolvePublicationStatus({ isNew: false, createdProjectId: 42, baselineIsPublished: '0' }),
    'draft'
  );
  assert.equal(
    resolvePublicationStatus({ isNew: false, createdProjectId: 42, baselineIsPublished: true }),
    'published'
  );
});

test('resolveSaveStatus enforces precedence including validation_failed, partial_save, and pending operations', () => {
  assert.equal(resolveSaveStatus({ isSaving: true, pendingAction: 'publish', isDirty: true }), 'publishing');
  assert.equal(resolveSaveStatus({ isSaving: true, pendingAction: 'unpublish', isDirty: true }), 'unpublishing');
  assert.equal(resolveSaveStatus({ isSaving: true, pendingAction: 'retry', partialSavePending: true }), 'retrying');
  assert.equal(resolveSaveStatus({ isSaving: true, isDirty: true }), 'saving');

  assert.equal(resolveSaveStatus({ partialSavePending: true, hasValidationError: true, isDirty: true }), 'partial_save');
  assert.equal(resolveSaveStatus({ hasValidationError: true, hasError: true, isDirty: true }), 'validation_failed');
  assert.equal(resolveSaveStatus({ hasError: true, isDirty: true }), 'save_failed');
  assert.equal(resolveSaveStatus({ isNew: true, createdProjectId: null, isDirty: false }), 'not_saved_yet');
  assert.equal(resolveSaveStatus({ isNew: false, isDirty: true }), 'unsaved_changes');
  assert.equal(resolveSaveStatus({ isNew: false, isDirty: false }), 'all_saved');
});

test('buildValidationSummary maps root, nested, stale block targets, and unknown keys safely', () => {
  const blocks = [
    { id: 'blk-1', type: 'heading_text' },
    { id: 'blk-2', type: 'video_embed' },
  ];
  const summary = buildValidationSummary(
    {
      'title.en': ['Title required'],
      blocks: ['Too many blocks'],
      'blocks.1.embedUrl': ['Invalid embed URL'],
      'blocks.99.content': ['Stale index'],
      theme_settings: ['Invalid theme'],
      'theme_settings.accentColor': ['Invalid HEX'],
      thumbnail: ['File too large'],
      unknown_server_field: ['Unexpected error'],
    },
    blocks
  );

  assert.equal(summary.total, 8);
  assert.equal(summary.byTab.project.length, 1);
  assert.equal(summary.byTab.block.length, 3);
  assert.equal(summary.byTab.theme.length, 2);
  assert.equal(summary.byTab.media.length, 1);
  assert.equal(summary.byTab.other.length, 1);

  assert.equal(summary.byTab.block[0].blockId, null); // root blocks error
  assert.equal(summary.byTab.block[1].blockId, 'blk-2');
  assert.equal(summary.byTab.block[2].blockId, null); // out-of-range index stays null
  assert.equal(summary.firstTarget.tab, 'project');
  assert.equal(summary.firstTarget.section, 'general');
});
