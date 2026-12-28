'use client';

export default function ProjectPreviewToc({
    entries = [],
    onSelectAnchor,
    previewLang = 'en',
}) {
    if (!entries.length) return null;

    const isAr = previewLang === 'ar';

    return (
        <nav
            aria-label={isAr ? 'جدول المحتويات' : 'Table of Contents'}
            dir={isAr ? 'rtl' : 'ltr'}
            className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5"
        >
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                {isAr ? 'المحتويات' : 'Contents'}
            </p>
            <ol className="flex flex-wrap gap-2">
                {entries.map((entry) => (
                    <li key={entry.id}>
                        <button
                            type="button"
                            onClick={() => onSelectAnchor?.(entry.anchorId)}
                            className="studio-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] px-2.5 py-1 text-xs font-medium text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--project-accent,var(--studio-accent))] hover:text-[var(--studio-text)]"
                        >
                            <span
                                dir="ltr"
                                className="font-mono text-[10px] font-bold"
                                style={{ color: 'var(--project-accent, var(--studio-accent))' }}
                            >
                                {String(entry.order).padStart(2, '0')}
                            </span>
                            <span className="max-w-[180px] truncate">{entry.label}</span>
                        </button>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
