import buildProduct from "@/test/factories/buildProduct";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setupStore } from "../store";
import { cartStorageKey, DehydratedCartItemData } from "../utils/cartUtils";
import { addToCart, cartInitialState, cartSelectors, removeFromCart, setQuantityForCart, toggleAllCartDataVariantIds } from "./cartSlice";

const product = buildProduct();

/**
 * A store whose cart is already hydrated (loaded from the API), which is the normal state while browsing.
 */
const hydratedStore = () => setupStore();

/**
 * A store whose cart was just restored from local storage and not yet loaded from the API.
 */
const dehydratedStore = (datas: DehydratedCartItemData[]) => setupStore({
  cart: { ...cartInitialState, dehydratedCartItemDatas: datas },
});

describe("cartSlice", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe("hydrated cart", () => {
    it("adds a new product at the top with its price totals", () => {
      const store = hydratedStore();

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));

      const state = store.getState();
      expect(cartSelectors.itemDatas(state)).toHaveLength(1);
      expect(cartSelectors.variantDatas(state)[0]).toMatchObject({
        productVariantId: 101,
        quantity: 2,
        totalPrice: 160000,
      });
      expect(cartSelectors.totalItems(state)).toBe(2);
      expect(cartSelectors.cachedProduct(1)(state)).toEqual(product);
    });

    it("adds quantities when the same variant is added again", () => {
      const store = hydratedStore();

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));
      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 3 }));

      expect(cartSelectors.variantDatas(store.getState())).toEqual([
        expect.objectContaining({ productVariantId: 101, quantity: 5 }),
      ]);
    });

    it("ignores adding a zero quantity", () => {
      const store = hydratedStore();

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 0 }));

      expect(cartSelectors.totalItems(store.getState())).toBe(0);
    });

    it("sets an exact quantity and recalculates the total", () => {
      const store = hydratedStore();
      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));

      store.dispatch(setQuantityForCart({ product, productVariantId: 101, quantity: 7 }));

      expect(cartSelectors.variantDatas(store.getState())[0]).toMatchObject({ quantity: 7, totalPrice: 560000 });
    });

    it("removes the product and its cached data when its last variant is removed", () => {
      const store = hydratedStore();
      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));
      store.dispatch(toggleAllCartDataVariantIds(true));

      store.dispatch(removeFromCart({ productId: 1, productVariantId: 101 }));

      const state = store.getState();
      expect(cartSelectors.itemDatas(state)).toEqual([]);
      expect(cartSelectors.cachedProduct(1)(state)).toBeUndefined();
      expect(cartSelectors.selectedVariantIds(state)).toEqual({});
    });

    it("selects and unselects every variant", () => {
      const store = hydratedStore();
      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 1 }));
      store.dispatch(addToCart({ product, productVariantId: 102, quantity: 1 }));

      store.dispatch(toggleAllCartDataVariantIds(true));
      expect(cartSelectors.allSelected(store.getState())).toBe(true);

      store.dispatch(toggleAllCartDataVariantIds(false));
      expect(cartSelectors.allSelected(store.getState())).toBe(false);
    });

    it("saves the cart to local storage one second after the last change", async () => {
      vi.useFakeTimers();
      const store = hydratedStore();

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));
      await vi.advanceTimersByTimeAsync(999);
      expect(localStorage.getItem(cartStorageKey)).toBeNull();

      await vi.advanceTimersByTimeAsync(1);
      const saved = JSON.parse(localStorage.getItem(cartStorageKey)!);
      expect(saved).toEqual([{ productId: 1, productVariants: { 101: 2 } }]);
    });
  });

  describe("dehydrated cart (restored from local storage)", () => {
    it("counts items from the stored quantities", () => {
      const store = dehydratedStore([{ productId: 1, productVariants: { 101: 2, 102: 1 } }]);

      expect(cartSelectors.hydrated(store.getState())).toBe(false);
      expect(cartSelectors.totalItems(store.getState())).toBe(3);
    });

    it("adds a new product at the top", () => {
      const store = dehydratedStore([{ productId: 2, productVariants: { 201: 1 } }]);

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 2 }));

      expect(store.getState().cart.dehydratedCartItemDatas).toEqual([
        { productId: 1, productVariants: { 101: 2 } },
        { productId: 2, productVariants: { 201: 1 } },
      ]);
    });

    it("adds quantities when a product already in the cart is added again", () => {
      const store = dehydratedStore([{ productId: 1, productVariants: { 101: 2 } }]);

      store.dispatch(addToCart({ product, productVariantId: 101, quantity: 1 }));

      expect(store.getState().cart.dehydratedCartItemDatas).toEqual([{ productId: 1, productVariants: { 101: 3 } }]);
    });

    it("removes the product when its last variant is removed", () => {
      const store = dehydratedStore([{ productId: 1, productVariants: { 101: 2 } }]);

      store.dispatch(removeFromCart({ productId: 1, productVariantId: 101 }));

      // Removing the last product empties the dehydrated list, which the slice treats as "hydrated".
      expect(store.getState().cart.dehydratedCartItemDatas).toEqual([]);
      expect(cartSelectors.totalItems(store.getState())).toBe(0);
    });
  });
});
