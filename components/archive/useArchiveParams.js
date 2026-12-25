'use client';

import { useCallback, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function useArchiveParams({ offsetPadding = 24 } = {}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const filterBarRef = useRef(null);
    const resultsRef = useRef(null);

    const scrollToResults = useCallback(() => {
        requestAnimationFrame(() => {
            if (!resultsRef.current) return;
            const barHeight = filterBarRef.current?.offsetHeight || 160;
            const top =
                resultsRef.current.getBoundingClientRect().top +
                window.scrollY -
                barHeight -
                offsetPadding;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: 'smooth',
            });
        });
    }, [offsetPadding]);

    const getParam = useCallback(
        (key, fallback = '') => searchParams.get(key) || fallback,
        [searchParams]
    );

    const updateParams = useCallback(
        (updates, { resetPage = false, shouldScroll = false, defaults = {} } = {}) => {
            const params = new URLSearchParams(searchParams.toString());
            if (resetPage) params.delete('page');

            Object.entries(updates).forEach(([key, value]) => {
                const defaultVal = defaults[key];
                const isEmpty =
                    value === undefined ||
                    value === null ||
                    value === '' ||
                    value === 'all' ||
                    value === false ||
                    (defaultVal !== undefined && value === defaultVal) ||
                    (key === 'page' && Number(value) <= 1);

                if (isEmpty) params.delete(key);
                else params.set(key, String(value));
            });

            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });

            if (shouldScroll || (resetPage && !('q' in updates))) {
                scrollToResults();
            }
        },
        [pathname, router, searchParams, scrollToResults]
    );

    const resetParams = useCallback(() => {
        router.replace(pathname, { scroll: false });
        scrollToResults();
    }, [pathname, router, scrollToResults]);

    return {
        searchParams,
        getParam,
        updateParams,
        resetParams,
        scrollToResults,
        filterBarRef,
        resultsRef,
    };
}
