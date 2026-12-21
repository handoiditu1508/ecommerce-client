import Product, { ProductVariant } from "@/models/entities/Product";

/**
 * Builds a product variant; price fields are left empty so the variant inherits the product's prices.
 */
export const buildProductVariant = (overrides: Partial<ProductVariant> = {}): ProductVariant => ({
  id: 101,
  productId: 1,
  sku: "SKU-101",
  quantity: 10,
  name: "Black",
  ...overrides,
});

/**
 * Builds a product with two variants (ids 101 and 102) priced 100 000, discounted to 80 000.
 */
const buildProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  name: "Running Shoe",
  price: 100000,
  discountPrice: 80000,
  thumbnailPath: "/files/shoe.jpg",
  createdDate: "2026-01-01T00:00:00+00:00",
  modifiedDate: "2026-01-01T00:00:00+00:00",
  isDeleted: false,
  images: [],
  productVariants: [
    buildProductVariant({ id: 101, name: "Black" }),
    buildProductVariant({ id: 102, name: "White", sku: "SKU-102", price: 120000, discountPrice: 90000 }),
  ],
  discountPercentage: 20,
  ...overrides,
});

export default buildProduct;
