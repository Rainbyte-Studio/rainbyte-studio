import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types/portfolio';
import { splitLocalePath } from '../seo/locale';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = 'rainbyte-language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    // A `/el` URL is Greek whatever was stored before.
    if (splitLocalePath(window.location.pathname).explicit) return 'el';
    try {
      // Storage access can throw (blocked cookies/site data, some private modes).
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'el') {
        return saved;
      }
    } catch {
      // Fall back to English.
    }
    return 'en';
  });

  useEffect(() => {
    // Set the document language first so it never depends on storage access.
    document.documentElement.lang = language === 'el' ? 'el' : 'en';
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
