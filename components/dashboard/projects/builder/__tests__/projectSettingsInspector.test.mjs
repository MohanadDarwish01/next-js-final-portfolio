import test from 'node:test';
import assert from 'node:assert/strict';

import {
    computeNextAutoSlug,
    countSectionErrors,
    getSectionForErrorKey,
    getSectionsWithErrors,
    isSafeExternalProjectUrl,
} from '../shared/projectSettingsErrorMap.js';
import { hydrateProjectState, buildProjectJsonPayload } from '../builderSerializer.js';

test('getSectionForErrorKey maps field errors to their owning settings section', () => {
    assert.equal(getSectionForErrorKey('title.en'), 'general');
    assert.equal(getSectionForErrorKey('slug'), 'general');
    assert.equal(getSectionForErrorKey('project_category_id'), 'general');
    assert.equal(getSectionForErrorKey('project_year'), 'general');

    assert.equal(getSectionForErrorKey('category_label.ar'), 'bilingual');
    assert.equal(getSectionForErrorKey('description.en'), 'bilingual');
    assert.equal(getSectionForErrorKey('tags.en'), 'bilingual');
    assert.equal(getSectionForErrorKey('client_name.ar'), 'bilingual');

    assert.equal(getSectionForErrorKey('template_type'), 'template');
    assert.equal(getSectionForErrorKey('live_url'), 'links');
    assert.equal(getSectionForErrorKey('github_url'), 'links');
    assert.equal(getSectionForErrorKey('featured'), 'visibility');
    assert.equal(getSectionForErrorKey('chapters.0.title.en'), 'legacy');
    assert.equal(getSectionForErrorKey('quote.en'), 'legacy');
    assert.equal(getSectionForErrorKey('metrics.en'), 'legacy');
    assert.equal(getSectionForErrorKey('blocks.0.content'), null);
});

test('countSectionErrors and getSectionsWithErrors summarize collapsed section indicators', () => {
    const errors = {
        'title.en': ['REQUIRED'],
        slug: ['INVALID_SLUG'],
        live_url: ['INVALID_URL'],
        'chapters.0.body.en': ['REQUIRED'],
        'blocks.0.embedUrl': ['INVALID_EMBED_URL'],
    };

    const counts = countSectionErrors(errors);
    assert.equal(counts.general, 2);
    assert.equal(counts.links, 1);
    assert.equal(counts.legacy, 1);
    assert.equal(counts.bilingual, 0);

    assert.deepEqual(getSectionsWithErrors(errors), ['general', 'links', 'legacy']);
});

test('template switch preserves existing blocks, chapters, and bilingual content', () => {
    const raw = {
        id: 1,
        project_category_id: 2,
        slug: 'demo',
        template_type: 'case_study',
        category_label: { en: 'Web', ar: 'ويب' },
        title: { en: 'Demo', ar: 'تجربة' },
        description: { en: 'Desc', ar: 'وصف' },
        tags: { en: ['Next.js'], ar: ['نكست'] },
        blocks: [{ id: 'b-1', type: 'heading_text', order: 0, layout: {}, content: { en: { heading: 'Hi' }, ar: {} }, mediaIds: [] }],
        chapters: [{ id: 'ch-1', order: 1, title: { en: 'Intro', ar: 'مقدمة' }, body: { en: 'Body', ar: 'نص' }, media: [] }],
    };
    const state = hydrateProjectState(raw);
    const switched = { ...state, template_type: 'branding' };
    const payload = buildProjectJsonPayload(switched);

    assert.equal(payload.template_type, 'branding');
    assert.equal(payload.blocks.length, 1);
    assert.equal(payload.chapters.length, 1);
    assert.equal(payload.title.ar, 'تجربة');
});

test('computeNextAutoSlug continues updating across keystrokes and stops when manually edited', () => {
    const step1 = computeNextAutoSlug({
        isNew: true,
        createdProjectId: null,
        activeTab: 'en',
        currentSlug: '',
        prevTitleEn: '',
        nextTitleEn: 'M',
    });
    assert.equal(step1, 'm');

    const step2 = computeNextAutoSlug({
        isNew: true,
        createdProjectId: null,
        activeTab: 'en',
        currentSlug: 'm',
        prevTitleEn: 'M',
        nextTitleEn: 'My New Project',
    });
    assert.equal(step2, 'my-new-project');

    const manual = computeNextAutoSlug({
        isNew: true,
        createdProjectId: null,
        activeTab: 'en',
        currentSlug: 'custom-slug',
        prevTitleEn: 'My New Project',
        nextTitleEn: 'My New Project 2',
    });
    assert.equal(manual, null);

    const existing = computeNextAutoSlug({
        isNew: false,
        createdProjectId: 12,
        activeTab: 'en',
        currentSlug: '',
        prevTitleEn: '',
        nextTitleEn: 'Updated',
    });
    assert.equal(existing, null);
});

test('isSafeExternalProjectUrl accepts http/https and rejects credentials and unsafe schemes', () => {
    assert.equal(isSafeExternalProjectUrl('https://example.com/demo'), true);
    assert.equal(isSafeExternalProjectUrl('http://localhost:3000'), true);
    assert.equal(isSafeExternalProjectUrl('https://user:pass@example.com'), false);
    assert.equal(isSafeExternalProjectUrl('javascript:alert(1)'), false);
});
