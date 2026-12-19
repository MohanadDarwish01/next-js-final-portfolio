'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getContactContent } from '../api/contact.service';
import { contactMock } from '../mocks/contact.mock';

export function useContactContent(initialLang = 'en', initialData = null) {
    const { i18n } = useTranslation();

    const resolvedLang = (i18n?.resolvedLanguage || i18n?.language || initialLang)
        .toLowerCase()
        .startsWith('ar')
        ? 'ar'
        : 'en';

    const [data, setData] = useState(
        initialData ?? contactMock[resolvedLang] ?? contactMock.en
    );

    useEffect(() => {
        if (initialData) setData(initialData);
    }, [initialData]);

    useEffect(() => {
        let active = true;
        getContactContent(resolvedLang).then((res) => {
            if (active) setData(res);
        });
        return () => {
            active = false;
        };
    }, [resolvedLang]);

    return { data, locale: resolvedLang };
}
