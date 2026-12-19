import { useCallback, useEffect, useState } from "preact/hooks";
import { getLang, tKey, toggleLang, type Lang, type TranslationKey } from "@/lib/i18n";
import { getTheme, toggleTheme, type Theme } from "@/lib/theme";

export function useSite(initialLang: Lang = "zh") {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setLang(getLang());
    setTheme(getTheme());

    const onLang = (event: Event) => {
      const detail = (event as CustomEvent<Lang>).detail;
      setLang(detail || getLang());
    };
    const onTheme = (event: Event) => {
      const detail = (event as CustomEvent<Theme>).detail;
      setTheme(detail || getTheme());
    };

    window.addEventListener("site-lang-change", onLang);
    window.addEventListener("site-theme-change", onTheme);
    return () => {
      window.removeEventListener("site-lang-change", onLang);
      window.removeEventListener("site-theme-change", onTheme);
    };
  }, []);

  const t = useCallback((key: TranslationKey) => tKey(lang, key), [lang]);

  return {
    lang,
    theme,
    t,
    toggleLang,
    toggleTheme,
  };
}
