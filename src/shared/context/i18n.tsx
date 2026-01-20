"use client";

import { type Language, translations } from "@/lib";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type I18nContextValue = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [lang, setLang] = useState<Language>("en");

  // Load language preference from localStorage
  useEffect(() => {
    const stored = globalThis.localStorage?.getItem("lang");
    if (stored === "en" || stored === "es") {
      setLang(stored);
    }
  }, []);

  // Persist language selection
  useEffect(() => {
    globalThis.localStorage?.setItem("lang", lang);
  }, [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: (key: string) => translations[lang]?.[key] ?? key,
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n debe usarse dentro de I18nProvider");
  }
  return ctx;
};
