import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import frFlag from '../../../assets/france.webp';
import enFlag from '../../../assets/eng.png';
import arFlag from '../../../assets/tun.png';

const LANGUAGE_STORAGE_KEY = 'tuniloc_language';
const SUPPORTED_LANGUAGES = ['fr', 'en', 'ar'];

// eslint-disable-next-line react-refresh/only-export-components -- Context file: exports constants, the context, Provider and useLanguage hook together.
export const LANGUAGE_OPTIONS = [
    { code: 'fr', label: 'Francais', nativeLabel: 'Français', flag: frFlag },
    { code: 'en', label: 'English', nativeLabel: 'English', flag: enFlag },
    { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', flag: arFlag }
];

const LanguageContext = createContext({
    language: 'fr',
    setLanguage: () => {},
    isArabic: false,
    t: (fr) => fr
});

const pickTranslation = (language, fr, en, ar) => {
    const frValue = fr ?? '';
    const enValue = en ?? frValue;
    const arValue = ar ?? enValue ?? frValue;

    if (language === 'ar') return arValue || enValue || frValue;
    if (language === 'en') return enValue || frValue || arValue;
    return frValue || enValue || arValue;
};

const getInitialLanguage = () => {
    try {
        const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        return SUPPORTED_LANGUAGES.includes(savedLanguage) ? savedLanguage : 'fr';
    } catch {
        return 'fr';
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(getInitialLanguage);

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        document.body.classList.toggle('is-rtl', language === 'ar');

        try {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
        } catch {
            // Ignore storage errors (private mode, blocked storage, etc.)
        }
    }, [language]);

    const value = useMemo(
        () => ({
            language,
            setLanguage,
            isArabic: language === 'ar',
            t: (fr, en, ar) => pickTranslation(language, fr, en, ar)
        }),
        [language]
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- Context file: useLanguage hook exported alongside the Provider.
export const useLanguage = () => useContext(LanguageContext);
