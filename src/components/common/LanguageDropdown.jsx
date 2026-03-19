import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS, useLanguage } from './LanguageContext';

const LanguageDropdown = ({ onDark = false, className = '' }) => {
    const { language, setLanguage, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef(null);

    const activeLanguage = useMemo(
        () => LANGUAGE_OPTIONS.find((option) => option.code === language) || LANGUAGE_OPTIONS[0],
        [language]
    );

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    return (
        <div
            ref={wrapperRef}
            className={`tl-lang-dropdown ${onDark ? 'tl-lang-dropdown--dark' : 'tl-lang-dropdown--light'} ${className}`.trim()}
        >
            <button
                type="button"
                className="tl-lang-trigger"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-label={t('Changer la langue', 'Change language', 'تغيير اللغة')}
            >
                <span className="tl-lang-flag" aria-hidden="true">
                    <img className="tl-lang-flag-img" src={activeLanguage.flag} alt="" />
                </span>
                <span className="tl-lang-code">{activeLanguage.code.toUpperCase()}</span>
                <span className={`tl-lang-chevron ${open ? 'open' : ''}`} aria-hidden="true">▾</span>
            </button>

            {open && (
                <div className="tl-lang-menu" role="listbox" aria-label={t('Options de langue', 'Language options', 'خيارات اللغة')}>
                    {LANGUAGE_OPTIONS.map((option) => (
                        <button
                            key={option.code}
                            type="button"
                            className={`tl-lang-option ${language === option.code ? 'active' : ''}`}
                            onClick={() => {
                                setLanguage(option.code);
                                setOpen(false);
                            }}
                        >
                            <span className="tl-lang-flag" aria-hidden="true">
                                <img className="tl-lang-flag-img" src={option.flag} alt="" />
                            </span>
                            <span className="tl-lang-name">{option.nativeLabel}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageDropdown;
