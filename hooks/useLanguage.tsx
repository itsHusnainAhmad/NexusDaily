'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  isUrdu: boolean;
  isEnglish: boolean;
  dir: 'ltr';
  t: (urdu: string, english: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('en'); // Always English
  
  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  }, []);
  
  const setLang = (newLang: Language) => {
    // No-op, force English
  };
  
  const t = (urdu: string, english: string) => english; // Always English
  
  return (
    <LanguageContext.Provider value={{
      lang,
      setLang,
      isUrdu: false,
      isEnglish: true,
      dir: 'ltr',
      t,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
