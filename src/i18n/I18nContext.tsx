import React, { createContext, useContext, useEffect, useState } from 'react';
import type { LanguageCode } from '../types/schema';
import { TRANSLATIONS, type TranslationKey } from './translations';

interface I18nContextValue {
  language: LanguageCode;
  isRTL: boolean;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: TranslationKey, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'en',
  isRTL: false,
  setLanguage: () => undefined,
  t: (key, fallback) => fallback ?? TRANSLATIONS.en[key] ?? key,
});

const STORAGE_KEY = 'hdp_language';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  const isRTL = language === 'ur';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language, isRTL]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
  };

  const t = (key: TranslationKey, fallback?: string) => {
    return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
  };

  return (
    <I18nContext.Provider value={{ language, isRTL, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
