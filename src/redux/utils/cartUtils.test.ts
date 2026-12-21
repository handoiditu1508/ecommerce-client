import buildProduct from "@/test/factories/buildProduct";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cartInitialState } from "../slices/cartSlice";
import { cartStorageKey, CartItemData, dehydrateCartItemData, generateCartItemData, generateCartProductVariantData, getPreloadedCartState, hydrateCartItemData, loadCartDatasFromLocal, refreshCartItemData } from "./cartUtils";

describe("cartUtils", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("generateCartProductVariantData", () => {
    it("uses the product's prices and thumbnail when the variant has none", () => {
      const data = generateCartProductVariantData(buildProduct(), 101, 2);

      expect(data).toEqual({
        productVariantId: 101,
        productVariantName: "Black",
        quantity: 2,
        thumbnailPath: "/files/shoe.jpg",
        price: 100000,
        discountPrice: 80000,
        totalPrice: 160000,
      });
    });

    it("uses the variant's own prices when set", () => {
      const data = generateCartProductVariantData(buildProduct(), 102, 3);

      expect(data).toMatchObject({ price: 120000, discountPrice: 90000, totalPrice: 270000 });
    });

    it("returns undefined for a variant the product does not have", () => {
      expect(generateCartProductVariantData(buildProduct(), 999)).toBeUndefined();
      expect(generateCartItemData(buildProduct(), 999)).toBeUndefined();
    });
  });

  describe("dehydrate / hydrate", () => {
    it("round-trips a cart item through local storage shape", () => {
      const product = buildProduct();
      const item: CartItemData = {
        productId: 1,
        productName: "Running Shoe",
        productVariants: [
          generateCartProductVariantData(product, 101, 2)!,
          generateCartProductVariantData(product, 102, 1)!,
        ],
      };

      const dehydrated = dehydrateCartItemData(item);

      expect(dehydrated).toEqual({ productId: 1, productVariants: { 101: 2, 102: 1 } });
      expect(hydrateCartItemData(dehydrated, product)).toEqual(item);
    });

    it("drops zero quantities and variants that no longer exist when hydrating", () => {
      const stored = { productId: 1, productVariants: { 101: 0, 102: 1, 999: 4 } };

      const hydrated = hydrateCartItemData(stored, buildProduct());

      expect(hydrated.productVariants.map((v) => v.productVariantId)).toEqual([102]);
    });
  });

  describe("loadCartDatasFromLocal / getPreloadedCartState", () => {
    it("returns the stored cart", () => {
      localStorage.setItem(cartStorageKey, JSON.stringify([{ productId: 1, productVariants: { 101: 2 } }]));

      expect(getPreloadedCartState()).toEqual({
        ...cartInitialState,
        dehydratedCartItemDatas: [{ productId: 1, productVariants: { 101: 2 } }],
      });
    });

    it("returns the empty cart when nothing is stored", () => {
      expect(loadCartDatasFromLocal()).toBeUndefined();
      expect(getPreloadedCartState()).toBe(cartInitialState);
    });

    it("discards a corrupted stored cart instead of crashing", () => {
      vi.spyOn(console, "error").mockImplementation(() => { });
      localStorage.setItem(cartStorageKey, "{not json");

      expect(loadCartDatasFromLocal()).toBeUndefined();
      expect(localStorage.getItem(cartStorageKey)).toBeNull();
    });
  });

  describe("refreshCartItemData", () => {
    it("applies new names and prices and removes variants that were deleted", () => {
      const item = generateCartItemData(buildProduct(), 101, 2)!;
      item.productVariants.push(generateCartProductVariantData(buildProduct(), 102, 1)!);
      const updated = buildProduct({
        name: "Running Shoe v2",
        discountPrice: 70000,
        productVariants: [buildProduct().productVariants[0]],
      });

      refreshCartItemData(updated, item);

      expect(item.productName).toBe("Running Shoe v2");
      expect(item.productVariants).toHaveLength(1);
      expect(item.productVariants[0]).toMatchObject({
        productVariantId: 101,
        discountPrice: 70000,
        totalPrice: 140000,
      });
    });
  });
});
