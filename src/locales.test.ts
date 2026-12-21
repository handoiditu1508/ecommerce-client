import { describe, expect, it } from "vitest";
import { loadLocaleNamespaces } from "./test/i18n";

/**
 * Flattens nested translation objects into dotted keys, e.g. `{ a: { b: "x" } }` -> `["a.b"]`.
 */
const flattenKeys = (value: unknown, prefix = ""): string[] => {
  if (value === null || typeof value !== "object") {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) => flattenKeys(child, prefix ? `${prefix}.${key}` : key));
};

const english = loadLocaleNamespaces("en-US");
const vietnamese = loadLocaleNamespaces("vi-VN");

describe("locales", () => {
  it("has the same namespace files in every locale", () => {
    expect(Object.keys(vietnamese).sort()).toEqual(Object.keys(english).sort());
  });

  it.each(Object.keys(english))("namespace %s has the same keys in en-US and vi-VN", (namespace) => {
    const englishKeys = flattenKeys(english[namespace]).sort();
    const vietnameseKeys = flattenKeys(vietnamese[namespace] ?? {}).sort();

    expect({
      missingInVietnamese: englishKeys.filter((key) => !vietnameseKeys.includes(key)),
      missingInEnglish: vietnameseKeys.filter((key) => !englishKeys.includes(key)),
    }).toEqual({ missingInVietnamese: [], missingInEnglish: [] });
  });
});
