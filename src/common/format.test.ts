import { describe, expect, it } from "vitest";
import { camelToKebabCase, camelToTitleCase, kebabToCamelCase, kebabToPascalCase, kebabToTitleCase, percentFormat, reversedPercentFormat, toVndCurrency } from "./format";

describe("format", () => {
  it("formats percentages and their complement", () => {
    expect(percentFormat(25)).toBe("25%");
    expect(reversedPercentFormat(25)).toBe("75%");
  });

  it.each([
    [camelToKebabCase, "productVariantName", "product-variant-name"],
    [camelToTitleCase, "productVariantName", "Product Variant Name"],
    [kebabToTitleCase, "product-variant-name", "Product Variant Name"],
    [kebabToPascalCase, "product-variant-name", "ProductVariantName"],
    [kebabToCamelCase, "product-variant-name", "productVariantName"],
  ])("%o converts %s to %s", (convert, input, expected) => {
    expect(convert(input)).toBe(expected);
  });

  it("formats VND with dot thousand separators and no decimals", () => {
    // Intl puts a non-breaking space before the currency sign; \s matches it.
    expect(toVndCurrency(1234567.89)).toMatch(/^1\.234\.568\s₫$/);
    expect(toVndCurrency(0)).toMatch(/^0\s₫$/);
  });
});
