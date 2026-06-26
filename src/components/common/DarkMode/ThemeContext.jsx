import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const THEME_STORAGE_KEY = 'tuniloc_dark';

 
const ThemeContext = createContext({
    darkMode: false,
    setDarkMode: () => {},
    toggleDarkMode: () => {}
});

const getInitialTheme = () => {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
};

export const ThemeProvider = ({ children }) => {
    const [darkMode, setDarkMode] = useState(getInitialTheme);

    useEffect(() => {
        document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light');
        document.body.classList.toggle('tl-dark', darkMode);
        document.body.classList.toggle('theme-dark', darkMode);
        document.body.classList.toggle('theme-light', !darkMode);

        try {
            localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
        } catch {
            // Ignore storage errors.
        }
    }, [darkMode]);

    const value = useMemo(
        () => ({
            darkMode,
            setDarkMode,
            toggleDarkMode: () => setDarkMode((prev) => !prev)
        }),
        [darkMode]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- Context file: useTheme hook exported alongside the Provider.
export const useTheme = () => useContext(ThemeContext);
