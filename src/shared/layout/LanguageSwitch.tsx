"use client";

import type { Language } from "@/lib";
import { useI18n } from "@/shared/context";

const options: { value: Language; label: string }[] = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];

export const LanguageSwitch = () => {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="lang-switch">
      <label htmlFor="language">{t("actions.language")}</label>
      <select id="language" value={lang} onChange={(e) => setLang(e.target.value as Language)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};
