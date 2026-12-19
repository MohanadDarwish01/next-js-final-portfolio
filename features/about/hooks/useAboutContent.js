'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAboutContent } from '../api/about.service';
import { aboutMock } from '../mocks/about.mock';

export function useAboutContent(initialLang = 'en', initialData = null) {
    const { i18n } = useTranslation();

    const resolvedLang = (i18n?.resolvedLanguage || i18n?.language || initialLang)
        .toLowerCase()
        .startsWith('ar')
        ? 'ar'
        : 'en';

    const [data, setData] = useState(
        initialData ?? aboutMock[resolvedLang] ?? aboutMock.en
    );

    useEffect(() => {
        if (initialData) setData(initialData);
    }, [initialData]);

    useEffect(() => {
        let active = true;
        getAboutContent(resolvedLang).then((res) => {
            if (active) setData(res);
        });
        return () => {
            active = false;
        };
    }, [resolvedLang]);

    return { data, locale: resolvedLang };
}
