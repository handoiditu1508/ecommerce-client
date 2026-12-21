import i18n, { Resource, ResourceLanguage } from "i18next";
import { initReactI18next } from "react-i18next";

/**
 * Loads every namespace file of a locale from `public/locales/{locale}/*.json`, keyed by namespace name.
 */
export const loadLocaleNamespaces = (locale: "en-US" | "vi-VN"): ResourceLanguage => {
  const files = locale === "en-US"
    ? import.meta.glob<Record<string, unknown>>("../../public/locales/en-US/*.json", { eager: true, import: "default" })
    : import.meta.glob<Record<string, unknown>>("../../public/locales/vi-VN/*.json", { eager: true, import: "default" });

  return Object.fromEntries(Object.entries(files).map(([path, json]) => [
    path.substring(path.lastIndexOf("/") + 1).replace(".json", ""),
    json,
  ]));
};

const resources: Resource = {
  "en-US": loadLocaleNamespaces("en-US"),
};

// Same options as src/i18n.ts, but with translations bundled in instead of loaded over HTTP,
// so tests can find elements by their real English text.
i18n
  .use(initReactI18next)
  .init({
    lng: "en-US",
    fallbackLng: "en-US",
    resources,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
