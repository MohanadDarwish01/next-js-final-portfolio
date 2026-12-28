'use client';

import { useState } from 'react';
import {
    Archive,
    ArrowDown,
    ArrowUp,
    BookOpen,
    Camera,
    ExternalLink,
    Eye,
    FileText,
    FolderKanban,
    GitBranch,
    Globe,
    Layers,
    Link2,
    Palette,
    Plus,
    Share2,
    Star,
    Trash2,
} from 'lucide-react';
import {
    AccordionSection,
    Badge,
    Button,
    FieldWrapper,
    Input,
    Select,
    Textarea,
} from '../../../ui';
import {
    computeNextAutoSlug,
    countSectionErrors,
    getSectionsWithErrors,
    isSafeExternalProjectUrl,
} from '../shared/projectSettingsErrorMap';

const TEMPLATE_OPTIONS = [
    { id: 'case_study', icon: BookOpen, label: { en: 'Case Study', ar: 'دراسة حالة' } },
    { id: 'photoshoot', icon: Camera, label: { en: 'Photoshoot', ar: 'جلسة تصوير' } },
    { id: 'social_media', icon: Share2, label: { en: 'Social Media', ar: 'تواصل اجتماعي' } },
    { id: 'branding', icon: Palette, label: { en: 'Branding', ar: 'هوية بصرية' } },
];


function splitTags(str) {
    return String(str || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export default function ProjectSettingsInspector({
    state,
    setState,
    setLocalized,
    tagsText,
    setTagsText,
    metricsText,
    setMetricsText,
    categories = [],
    effectiveCategoryId = '',
    activeTab = 'en',
    isNew = false,
    createdProjectId = null,
    errors = {},
    onAddChapter,
    onMoveChapter,
    onRemoveChapter,
    onUpdateChapter,
    isRtl = false,
    t,
}) {
    const copy = t?.builder?.settings || {};
    const contentDir = activeTab === 'ar' ? 'rtl' : 'ltr';
    const langKey = isRtl ? 'ar' : 'en';

    const [openSections, setOpenSections] = useState({
        general: true,
        bilingual: false,
        template: false,
        links: false,
        visibility: false,
        legacy: false,
    });
    const [collapsedForErrors, setCollapsedForErrors] = useState({});

    const [legacySubOpen, setLegacySubOpen] = useState({
        chapters: true,
        quote: false,
    });
    const [collapsedLegacyForErrors, setCollapsedLegacyForErrors] = useState({});

    const sectionErrorCounts = countSectionErrors(errors);
    const errorSections = getSectionsWithErrors(errors);
    const errorSectionSet = new Set(errorSections);

    const isSectionOpen = (key) =>
        Boolean(
            openSections[key] ||
            (errorSectionSet.has(key) && collapsedForErrors[key] !== errors)
        );

    const toggleSection = (key) => {
        const currentlyOpen = isSectionOpen(key);
        setOpenSections((prev) => ({ ...prev, [key]: !currentlyOpen }));
        if (currentlyOpen && errorSectionSet.has(key)) {
            setCollapsedForErrors((prev) => ({ ...prev, [key]: errors }));
        }
    };

    const hasChapterErrors = Object.keys(errors || {}).some(
        (k) => k === 'chapters' || k.startsWith('chapters.')
    );
    const hasQuoteMetricErrors = Object.keys(errors || {}).some(
        (k) => k.startsWith('quote') || k.startsWith('metrics')
    );

    const isChaptersOpen = Boolean(
        legacySubOpen.chapters ||
        (hasChapterErrors && collapsedLegacyForErrors.chapters !== errors)
    );
    const isQuoteOpen = Boolean(
        legacySubOpen.quote ||
        (hasQuoteMetricErrors && collapsedLegacyForErrors.quote !== errors)
    );

    const toggleLegacySub = (key) => {
        const currentlyOpen = key === 'chapters' ? isChaptersOpen : isQuoteOpen;
        setLegacySubOpen((prev) => ({ ...prev, [key]: !currentlyOpen }));
        const hasErr = key === 'chapters' ? hasChapterErrors : hasQuoteMetricErrors;
        if (currentlyOpen && hasErr) {
            setCollapsedLegacyForErrors((prev) => ({ ...prev, [key]: errors }));
        }
    };

    const otherTab = activeTab === 'en' ? 'ar' : 'en';

    const fieldErr = (key) => {
        const val = errors?.[key];
        if (!val) return undefined;
        return Array.isArray(val) ? val[0] : val;
    };

    const liveUrlSafe = isSafeExternalProjectUrl(state.live_url);
    const githubUrlSafe = isSafeExternalProjectUrl(state.github_url);

    return (
        <div className="space-y-3">
            {/* A. General Information */}
            <AccordionSection
                id="settings-general"
                icon={FolderKanban}
                title={copy.generalTitle || (isRtl ? 'المعلومات الأساسية' : 'General Information')}
                description={
                    copy.generalDesc ||
                    (isRtl ? 'العنوان، الرابط، التصنيف، والسنة' : 'Title, slug, category, and year')
                }
                open={isSectionOpen('general')}
                onToggle={() => toggleSection('general')}
                errorCount={sectionErrorCounts.general}
            >
                <div className="space-y-3">
                    {fieldErr(`title.${otherTab}`) && (
                        <p
                            role="alert"
                            className="rounded-lg border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]/50 px-2.5 py-1.5 text-[11px] font-medium text-[var(--studio-danger)]"
                        >
                            {otherTab.toUpperCase()}: {fieldErr(`title.${otherTab}`)}
                        </p>
                    )}
                    <div dir={contentDir}>
                        <FieldWrapper
                            label={`${copy.titleLabel || (isRtl ? 'العنوان' : 'Title')} (${activeTab.toUpperCase()})`}
                            required
                            error={fieldErr(`title.${activeTab}`)}
                        >
                            <Input
                                type="text"
                                required
                                value={state.title?.[activeTab] || ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    const nextSlug = computeNextAutoSlug({
                                        isNew,
                                        createdProjectId,
                                        activeTab,
                                        currentSlug: state.slug,
                                        prevTitleEn: state.title?.en,
                                        nextTitleEn: val,
                                    });
                                    setLocalized('title', activeTab, val);
                                    if (nextSlug !== null) {
                                        setState((p) => ({ ...p, slug: nextSlug }));
                                    }
                                }}
                                className="h-9 text-xs"
                            />
                        </FieldWrapper>
                    </div>

                    <FieldWrapper
                        label={copy.slugLabel || (isRtl ? 'الرابط المختصر (Slug)' : 'Slug')}
                        required
                        error={fieldErr('slug')}
                    >
                        <Input
                            type="text"
                            required
                            dir="ltr"
                            value={state.slug || ''}
                            onChange={(e) => setState((p) => ({ ...p, slug: e.target.value }))}
                            className="h-9 font-mono text-xs"
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label={copy.categoryLabel || (isRtl ? 'التصنيف' : 'Category')}
                        required
                        error={fieldErr('project_category_id')}
                    >
                        <Select
                            required
                            value={effectiveCategoryId}
                            onChange={(e) =>
                                setState((p) => ({ ...p, project_category_id: e.target.value }))
                            }
                            className="h-9 text-xs"
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.label?.[langKey] || c.label?.en || c.slug}
                                </option>
                            ))}
                        </Select>
                    </FieldWrapper>

                    <FieldWrapper
                        label={copy.yearLabel || (isRtl ? 'سنة المشروع' : 'Project Year')}
                        error={fieldErr('project_year')}
                    >
                        <Input
                            type="text"
                            dir="ltr"
                            value={state.project_year || ''}
                            onChange={(e) =>
                                setState((p) => ({ ...p, project_year: e.target.value }))
                            }
                            placeholder="2026"
                            className="h-9 font-mono text-xs"
                        />
                    </FieldWrapper>
                </div>
            </AccordionSection>

            {/* B. Bilingual Content */}
            <AccordionSection
                id="settings-bilingual"
                icon={FileText}
                title={copy.bilingualTitle || (isRtl ? 'المحتوى ثنائي اللغة' : 'Bilingual Content')}
                description={
                    activeTab === 'ar'
                        ? isRtl ? 'تحرير النسخة العربية (RTL)' : 'Editing Arabic (RTL)'
                        : isRtl ? 'تحرير النسخة الإنجليزية (LTR)' : 'Editing English (LTR)'
                }
                badge={
                    <Badge variant="neutral" mono>
                        {activeTab.toUpperCase()}
                    </Badge>
                }
                open={isSectionOpen('bilingual')}
                onToggle={() => toggleSection('bilingual')}
                errorCount={sectionErrorCounts.bilingual}
            >
                <div dir={contentDir} className="space-y-3">
                    {['category_label', 'tags', 'description', 'content', 'client_name']
                        .map((f) => fieldErr(`${f}.${otherTab}`))
                        .filter(Boolean)[0] && (
                        <p
                            role="alert"
                            className="rounded-lg border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]/50 px-2.5 py-1.5 text-[11px] font-medium text-[var(--studio-danger)]"
                        >
                            {otherTab.toUpperCase()}:{' '}
                            {['category_label', 'tags', 'description', 'content', 'client_name']
                                .map((f) => fieldErr(`${f}.${otherTab}`))
                                .filter(Boolean)[0]}
                        </p>
                    )}
                    <FieldWrapper
                        label={`${copy.badgeLabel || (isRtl ? 'شارة التصنيف' : 'Category Badge')} (${activeTab.toUpperCase()})`}
                        required
                        error={fieldErr(`category_label.${activeTab}`)}
                    >
                        <Input
                            type="text"
                            required
                            value={state.category_label?.[activeTab] || ''}
                            onChange={(e) =>
                                setLocalized('category_label', activeTab, e.target.value)
                            }
                            placeholder={activeTab === 'en' ? 'Web Experience' : 'تجربة ويب'}
                            className="h-9 text-xs"
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label={`${copy.tagsLabel || (isRtl ? 'الوسوم (مفصولة بفاصلة)' : 'Tags (comma-separated)')} (${activeTab.toUpperCase()})`}
                        required
                        error={fieldErr(`tags.${activeTab}`)}
                    >
                        <Input
                            type="text"
                            required
                            value={tagsText?.[activeTab] || ''}
                            onChange={(e) => {
                                const val = e.target.value;
                                setTagsText((p) => ({ ...p, [activeTab]: val }));
                                setState((p) => ({
                                    ...p,
                                    tags: { ...p.tags, [activeTab]: splitTags(val) },
                                }));
                            }}
                            placeholder={
                                activeTab === 'en' ? 'Next.js, UI/UX, Motion' : 'واجهة ويب, تفاعلي'
                            }
                            className="h-9 text-xs"
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label={`${copy.summaryLabel || (isRtl ? 'الوصف المختصر' : 'Summary / Description')} (${activeTab.toUpperCase()})`}
                        required
                        error={fieldErr(`description.${activeTab}`)}
                    >
                        <Textarea
                            rows={3}
                            required
                            value={state.description?.[activeTab] || ''}
                            onChange={(e) =>
                                setLocalized('description', activeTab, e.target.value)
                            }
                            className="text-xs"
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label={`${copy.bodyLabel || (isRtl ? 'المحتوى التفصيلي' : 'Body Content')} (${activeTab.toUpperCase()})`}
                        error={fieldErr(`content.${activeTab}`)}
                    >
                        <Textarea
                            rows={3}
                            value={state.content?.[activeTab] || ''}
                            onChange={(e) => setLocalized('content', activeTab, e.target.value)}
                            className="text-xs"
                        />
                    </FieldWrapper>

                    <FieldWrapper
                        label={`${copy.clientLabel || (isRtl ? 'اسم العميل' : 'Client Name')} (${activeTab.toUpperCase()})`}
                        error={fieldErr(`client_name.${activeTab}`)}
                    >
                        <Input
                            type="text"
                            value={state.client_name?.[activeTab] || ''}
                            onChange={(e) =>
                                setLocalized('client_name', activeTab, e.target.value)
                            }
                            className="h-9 text-xs"
                        />
                    </FieldWrapper>
                </div>
            </AccordionSection>

            {/* C. Project Template */}
            <AccordionSection
                id="settings-template"
                icon={Layers}
                title={copy.templateTitle || (isRtl ? 'قالب المشروع' : 'Project Template')}
                description={
                    copy.templateDesc ||
                    (isRtl ? 'لا يحذف تغيير القالب أي كتل أو محتوى' : 'Switching keeps all existing blocks')
                }
                open={isSectionOpen('template')}
                onToggle={() => toggleSection('template')}
                errorCount={sectionErrorCounts.template}
            >
                <div className="grid grid-cols-2 gap-2">
                    {TEMPLATE_OPTIONS.map((tpl) => {
                        const Icon = tpl.icon;
                        const selected = (state.template_type || 'case_study') === tpl.id;
                        return (
                            <button
                                key={tpl.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                    setState((p) => ({ ...p, template_type: tpl.id }))
                                }
                                className={`studio-focus-ring flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-start transition-colors ${selected
                                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                                    : 'border-[var(--studio-border)] bg-[var(--studio-bg)]/50 text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)]'
                                    }`}
                            >
                                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate text-[11px] font-semibold">
                                    {tpl.label[langKey] || tpl.label.en}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </AccordionSection>

            {/* D. External Links */}
            <AccordionSection
                id="settings-links"
                icon={Link2}
                title={copy.linksTitle || (isRtl ? 'الروابط الخارجية' : 'External Links')}
                description={
                    copy.linksDesc ||
                    (isRtl ? 'رابط الموقع الحي والمستودع' : 'Live site and repository URLs')
                }
                open={isSectionOpen('links')}
                onToggle={() => toggleSection('links')}
                errorCount={sectionErrorCounts.links}
            >
                <div className="space-y-3">
                    <FieldWrapper
                        label={copy.liveUrlLabel || (isRtl ? 'الرابط المباشر (Live URL)' : 'Live Website URL')}
                        error={fieldErr('live_url')}
                    >
                        <div className="flex items-center gap-1.5">
                            <div className="relative flex-1">
                                <Globe
                                    aria-hidden="true"
                                    className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
                                />
                                <Input
                                    type="url"
                                    dir="ltr"
                                    value={state.live_url || ''}
                                    onChange={(e) =>
                                        setState((p) => ({ ...p, live_url: e.target.value }))
                                    }
                                    placeholder="https://..."
                                    className="h-9 ps-8 font-mono text-xs"
                                />
                            </div>
                            {liveUrlSafe && (
                                <a
                                    href={state.live_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={isRtl ? 'فتح الرابط المباشر' : 'Open live URL'}
                                    className="studio-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </FieldWrapper>

                    <FieldWrapper
                        label={copy.githubUrlLabel || (isRtl ? 'رابط GitHub' : 'Repository URL (GitHub)')}
                        error={fieldErr('github_url')}
                    >
                        <div className="flex items-center gap-1.5">
                            <div className="relative flex-1">
                                <GitBranch
                                    aria-hidden="true"
                                    className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
                                />
                                <Input
                                    type="url"
                                    dir="ltr"
                                    value={state.github_url || ''}
                                    onChange={(e) =>
                                        setState((p) => ({ ...p, github_url: e.target.value }))
                                    }
                                    placeholder="https://github.com/..."
                                    className="h-9 ps-8 font-mono text-xs"
                                />
                            </div>
                            {githubUrlSafe && (
                                <a
                                    href={state.github_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={isRtl ? 'فتح المستودع' : 'Open repository URL'}
                                    className="studio-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </FieldWrapper>
                </div>
            </AccordionSection>

            {/* E. Visibility & Featured */}
            <AccordionSection
                id="settings-visibility"
                icon={Eye}
                title={copy.visibilityTitle || (isRtl ? 'الظهور والتمييز' : 'Visibility & Featured')}
                description={
                    copy.visibilityDesc ||
                    (isRtl ? 'حالة النشر وقائمة CMS المميزة' : 'Publication status and CMS featured flag')
                }
                open={isSectionOpen('visibility')}
                onToggle={() => toggleSection('visibility')}
                errorCount={sectionErrorCounts.visibility}
            >
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 px-3 py-2.5">
                        <span className="text-xs font-medium text-[var(--studio-text-secondary)]">
                            {copy.publicationStatus || (isRtl ? 'حالة النشر' : 'Publication Status')}
                        </span>
                        <Badge variant={state.is_published ? 'lime' : 'neutral'} dot>
                            {state.is_published
                                ? isRtl ? 'منشور' : 'Published'
                                : isRtl ? 'مسودة' : 'Draft'}
                        </Badge>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 px-3 py-2.5">
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--studio-text)]">
                                {copy.featuredLabel || (isRtl ? 'مشروع مميز (CMS)' : 'Featured (CMS)')}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[var(--studio-muted)]">
                                {copy.featuredNote ||
                                    (isRtl
                                        ? 'يُدار في النظام. مزامنة الرئيسية العامة مؤجلة.'
                                        : 'CMS-managed. Public homepage sync is deferred.')}
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-pressed={Boolean(state.featured)}
                            onClick={() => setState((p) => ({ ...p, featured: !p.featured }))}
                            className={`studio-focus-ring inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${state.featured
                                ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                                : 'border-[var(--studio-border-control)] bg-transparent text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                                }`}
                        >
                            <Star
                                className={`h-3.5 w-3.5 ${state.featured ? 'fill-current' : ''}`}
                                aria-hidden="true"
                            />
                            <span>
                                {state.featured
                                    ? isRtl ? 'مميز' : 'Featured'
                                    : isRtl ? 'عادي' : 'Standard'}
                            </span>
                        </button>
                    </div>
                </div>
            </AccordionSection>

            {/* F. Legacy Content */}
            <AccordionSection
                id="settings-legacy"
                icon={Archive}
                title={copy.legacyTitle || (isRtl ? 'المحتوى التقليدي (Legacy)' : 'Legacy Content')}
                description={
                    copy.legacyDesc ||
                    (isRtl ? 'الفصول القديمة، الاقتباس، ومؤشرات المشروع' : 'Chapters, quote, and project-level metrics')
                }
                badge={
                    <Badge variant="neutral" mono>
                        {state.chapters?.length || 0}
                    </Badge>
                }
                open={isSectionOpen('legacy')}
                onToggle={() => toggleSection('legacy')}
                errorCount={sectionErrorCounts.legacy}
            >
                <div className="space-y-3">
                    {/* Sub-section: Chapters */}
                    <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/40 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <button
                                type="button"
                                aria-expanded={isChaptersOpen}
                                onClick={() => toggleLegacySub('chapters')}
                                className="studio-focus-ring cursor-pointer text-xs font-bold text-[var(--studio-text-secondary)] hover:text-[var(--studio-text)]"
                            >
                                {copy.chaptersTitle || (isRtl ? 'الفصول' : 'Chapters')} ({state.chapters?.length || 0})
                            </button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                leftIcon={Plus}
                                onClick={onAddChapter}
                            >
                                {copy.addChapter || (isRtl ? 'إضافة فصل' : 'Add')}
                            </Button>
                        </div>

                        {fieldErr('chapters') && (
                            <p role="alert" className="mt-2 text-xs font-medium text-[var(--studio-danger)]">
                                {fieldErr('chapters')}
                            </p>
                        )}

                        {isChaptersOpen && (
                            <div className="mt-2.5 space-y-2.5">
                                {!state.chapters?.length ? (
                                    <p className="rounded-lg border border-dashed border-[var(--studio-border)] p-3 text-center text-[11px] text-[var(--studio-muted)]">
                                        {copy.noChapters || (isRtl ? 'لا توجد فصول تقليدية بعد.' : 'No legacy chapters yet.')}
                                    </p>
                                ) : (
                                    state.chapters.map((chapter, idx) => (
                                        <div
                                            key={chapter.id}
                                            className="space-y-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-2.5"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-[10px] font-bold text-[var(--studio-accent)]">
                                                    CH {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        disabled={idx === 0}
                                                        onClick={() => onMoveChapter?.(idx, -1)}
                                                        aria-label={isRtl ? 'نقل الفصل للأعلى' : 'Move chapter earlier'}
                                                        className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                                                    >
                                                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={idx === state.chapters.length - 1}
                                                        onClick={() => onMoveChapter?.(idx, 1)}
                                                        aria-label={isRtl ? 'نقل الفصل للأسفل' : 'Move chapter later'}
                                                        className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                                                    >
                                                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onRemoveChapter?.(idx)}
                                                        aria-label={isRtl ? 'حذف الفصل' : 'Remove chapter'}
                                                        className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)]"
                                                    >
                                                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div dir={contentDir} className="space-y-2">
                                                <Input
                                                    type="text"
                                                    value={chapter.title?.[activeTab] || ''}
                                                    onChange={(e) =>
                                                        onUpdateChapter?.(idx, 'title', activeTab, e.target.value)
                                                    }
                                                    placeholder={`${isRtl ? 'عنوان الفصل' : 'Chapter title'} (${activeTab.toUpperCase()})`}
                                                    className="h-8 text-xs"
                                                />
                                                {(fieldErr(`chapters.${idx}.title.${activeTab}`) ||
                                                    fieldErr(`chapters.${idx}.title.${otherTab}`)) && (
                                                    <p role="alert" className="text-[11px] font-medium text-[var(--studio-danger)]">
                                                        {fieldErr(`chapters.${idx}.title.${activeTab}`) ||
                                                            `${otherTab.toUpperCase()}: ${fieldErr(`chapters.${idx}.title.${otherTab}`)}`}
                                                    </p>
                                                )}
                                                <Textarea
                                                    rows={2}
                                                    value={chapter.body?.[activeTab] || ''}
                                                    onChange={(e) =>
                                                        onUpdateChapter?.(idx, 'body', activeTab, e.target.value)
                                                    }
                                                    placeholder={`${isRtl ? 'محتوى الفصل' : 'Chapter body'} (${activeTab.toUpperCase()})`}
                                                    className="text-xs"
                                                />
                                                {(fieldErr(`chapters.${idx}.body.${activeTab}`) ||
                                                    fieldErr(`chapters.${idx}.body.${otherTab}`)) && (
                                                    <p role="alert" className="text-[11px] font-medium text-[var(--studio-danger)]">
                                                        {fieldErr(`chapters.${idx}.body.${activeTab}`) ||
                                                            `${otherTab.toUpperCase()}: ${fieldErr(`chapters.${idx}.body.${otherTab}`)}`}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sub-section: Quote & Metrics */}
                    <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/40 p-2.5">
                        <button
                            type="button"
                            aria-expanded={isQuoteOpen}
                            onClick={() => toggleLegacySub('quote')}
                            className="studio-focus-ring w-full cursor-pointer text-start text-xs font-bold text-[var(--studio-text-secondary)] hover:text-[var(--studio-text)]"
                        >
                            {copy.quoteMetricsTitle || (isRtl ? 'الاقتباس والمؤشرات' : 'Quote & Metrics')} ({activeTab.toUpperCase()})
                        </button>

                        {isQuoteOpen && (
                            <div dir={contentDir} className="mt-2.5 space-y-2.5">
                                <FieldWrapper label={copy.quoteAuthor || (isRtl ? 'اسم صاحب الاقتباس' : 'Quote Author')}>
                                    <Input
                                        type="text"
                                        value={state.quote_author || ''}
                                        onChange={(e) =>
                                            setState((p) => ({ ...p, quote_author: e.target.value }))
                                        }
                                        className="h-8 text-xs"
                                    />
                                </FieldWrapper>

                                <FieldWrapper label={`${copy.quoteRole || (isRtl ? 'المنصب' : 'Author Role')} (${activeTab.toUpperCase()})`}>
                                    <Input
                                        type="text"
                                        value={state.quote_author_role?.[activeTab] || ''}
                                        onChange={(e) =>
                                            setLocalized('quote_author_role', activeTab, e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </FieldWrapper>

                                <FieldWrapper label={`${copy.quoteText || (isRtl ? 'نص الاقتباس' : 'Client Quote')} (${activeTab.toUpperCase()})`}>
                                    <Textarea
                                        rows={2}
                                        value={state.quote?.[activeTab] || ''}
                                        onChange={(e) =>
                                            setLocalized('quote', activeTab, e.target.value)
                                        }
                                        className="text-xs"
                                    />
                                </FieldWrapper>

                                <FieldWrapper
                                    label={`${copy.legacyMetrics || (isRtl ? 'مؤشرات المشروع (مفصولة بفاصلة)' : 'Project Metrics (comma-separated)')} (${activeTab.toUpperCase()})`}
                                >
                                    <Input
                                        type="text"
                                        value={metricsText?.[activeTab] || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setMetricsText((p) => ({ ...p, [activeTab]: val }));
                                            setState((p) => ({
                                                ...p,
                                                metrics: { ...p.metrics, [activeTab]: splitTags(val) },
                                            }));
                                        }}
                                        placeholder="+240% Speed, 99.98% Uptime"
                                        className="h-8 text-xs"
                                    />
                                </FieldWrapper>
                            </div>
                        )}
                    </div>
                </div>
            </AccordionSection>
        </div>
    );
}
