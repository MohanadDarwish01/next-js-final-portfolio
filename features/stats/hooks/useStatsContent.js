'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStatsContent } from '../api/stats.service';
import { statsMock } from '../mocks/stats.mock';

export function useStatsContent(initialLang = 'en', initialData = null) {
    const { i18n } = useTranslation();

    // Prefer live i18n language after hydration; fall back to SSR cookie lang
    const resolvedLang = (i18n?.resolvedLanguage || i18n?.language || initialLang)
        .toLowerCase()
        .startsWith('ar')
        ? 'ar'
        : 'en';

    const [data, setData] = useState(
        initialData ?? statsMock[resolvedLang] ?? statsMock.en
    );
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        let active = true;
        setIsLoading(true);

        getStatsContent(resolvedLang)
            .then((res) => {
                if (active) setData(res);
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });

        return () => {
            active = false;
        };
    }, [resolvedLang]);

    return { data, locale: resolvedLang, isLoading };
}
