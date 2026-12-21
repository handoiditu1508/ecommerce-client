import { describe, expect, it } from "vitest";
import { camelToKebabCase, camelToTitleCase, kebabToCamelCase, kebabToPascalCase, kebabToTitleCase, percentFormat, reversedPercentFormat } from "./format";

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
});
