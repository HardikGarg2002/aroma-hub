/**
 * One purchasable size of a product. Price and stock live here, not on the
 * product: a 10 ml and a 100 ml of the same scent are priced separately.
 */
export interface AdminVariant {
  id: string;
  size: string;
  /** Selling price: what the customer pays. */
  price: number;
  /**
   * Maximum retail price. Always >= `price`; when greater, the storefront
   * shows it struck through with the discount. Checkout never bills it.
   */
  mrp: number;
  stock_quantity: number;
  is_active: boolean;
}

/** The parts of an order that the orders list and the dashboard use. */
export type OrderSummary = Pick<
  AdminOrder,
  | "id"
  | "order_number"
  | "status"
  | "payment_status"
  | "customer_name"
  | "customer_email"
  | "items"
  | "total"
  | "currency"
  | "created_at"
>;

/** The parts of an order the taxes page uses: the amounts and where it shipped. */
export type OrderTaxRecord = Pick<
  AdminOrder,
  "id" | "status" | "payment_status" | "subtotal" | "discount" | "shipping" | "tax" | "currency" | "created_at"
> & {
  /** Province code from the shipping address, e.g. "ON". */
  province: string;
};

/** Units left of one size of a product. */
export interface StockLevel {
  product_id: string;
  size: string;
  stock_quantity: number;
}

/** A variant as submitted by the product form; id is absent when adding. */
export type AdminVariantInput = Omit<AdminVariant, "id"> & { id?: string };

/** Catalogue product as stored in the admin/DB layer (snake_case mirrors the table). */
export interface AdminProduct {
  id: string;
  product_code: string;
  name: string;
  inspired_by: string | null;
  description: string | null;
  currency: string;
  /** Purchasable sizes, cheapest first. A product needs at least one. */
  variants: AdminVariant[];
  /**
   * Collections this product belongs to, via the product_collections join
   * table. A product can be in several at once (e.g. "Amber" and
   * "Holiday Edit"), or none.
   */
  collection_ids: string[];
  /** Names for the ids above, in the same order. Read-only; for display. */
  collection_names: string[];
  /** Tags (gender, mood, family, ...) via the product_tags join table. */
  tag_ids: string[];
  /** Cover image: used on cards, orders and social previews. */
  image_url: string | null;
  /** Further images in display order, shown after the cover on the product page. */
  gallery_urls: string[];
  /** Scent notes, shown as a pyramid on the product page. */
  notes_top: string[];
  notes_heart: string[];
  notes_base: string[];
  /** Hand-picked for the homepage Bestsellers rail and badged on cards. */
  is_bestseller: boolean;
  is_active: boolean;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

/**
 * Fields an admin can edit; id and timestamps are server-managed, and
 * collection_names is derived from collection_ids on read. Variants are
 * written through as a set -- see setVariants() in the product store.
 */
export type AdminProductInput = Omit<
  AdminProduct,
  "id" | "created_at" | "updated_at" | "collection_names" | "variants"
> & { variants: AdminVariantInput[] };

/** Lowest active price across a product's variants, for list/card display. */
export function fromPrice(product: Pick<AdminProduct, "variants">): number | null {
  const prices = product.variants.filter((v) => v.is_active).map((v) => v.price);
  return prices.length ? Math.min(...prices) : null;
}

/**
 * A group of tags, e.g. Gender or Mood. Each group is one filter on the shop
 * page, keyed in the URL by its slug: /shop?gender=women&mood=fresh-clean.
 */
export interface AdminTagGroup {
  id: string;
  name: string;
  slug: string;
  /** "single": at most one tag per product (Gender). "multi": any number. */
  selection: "single" | "multi";
  show_in_filters: boolean;
  sort_order: number;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

export type AdminTagGroupInput = Omit<AdminTagGroup, "id" | "created_at" | "updated_at">;

/** A product attribute within a group, e.g. Women (Gender) or Fresh & clean (Mood). */
export interface AdminTag {
  id: string;
  group_id: string;
  name: string;
  /** Unique within its group; the value in the filter URL. */
  slug: string;
  description: string | null;
  /** Used by the homepage mood tiles; optional elsewhere. */
  image_url: string | null;
  /** Products with this tag also match every other tag in the group (Unisex). */
  is_universal: boolean;
  is_active: boolean;
  sort_order: number;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

export type AdminTagInput = Omit<AdminTag, "id" | "created_at" | "updated_at">;

/**
 * Product collection. Membership lives in the product_collections join table,
 * so a product can belong to several collections at once.
 */
export interface AdminCollection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

export type AdminCollectionInput = Omit<AdminCollection, "id" | "created_at" | "updated_at">;

export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface AdminOrderItem {
  product_id: string;
  /** Which size was bought. Null for orders placed before variants existed. */
  variant_id: string | null;
  /** Snapshotted at checkout, so later product edits don't rewrite history. */
  product_code: string;
  name: string;
  size: string;
  image_url: string | null;
  unit_price: number;
  quantity: number;
}

export interface AdminAddress {
  line1: string;
  line2: string | null;
  city: string;
  province: string;
  postal_code: string;
  country: string;
}

export interface AdminOrder {
  id: string;
  /** Human-facing reference, e.g. "AR-1042". */
  order_number: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  shipping_address: AdminAddress;
  items: AdminOrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  notes: string | null;
  /** Coupon redeemed on this order, if any. */
  coupon_code: string | null;
  /** How it was paid, e.g. "paypal"; null for orders not placed via checkout. */
  payment_provider: string | null;
  /** The provider's id for the payment (the PayPal order id). Unique. */
  payment_reference: string | null;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

/** What checkout hands the order store; ids, number and timestamps are generated. */
export type NewOrder = Omit<AdminOrder, "id" | "order_number" | "created_at" | "updated_at">;

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/**
 * A verified-buyer product review. Written through the signed review link for
 * one order (lib/reviews/link.ts), at most one per product per order, and
 * shown on the storefront only once approved.
 */
export interface AdminReview {
  id: string;
  product_id: string;
  /** Snapshot of the product's name when reviewed. */
  product_name: string;
  /** The order that makes this a verified purchase. Never shown publicly. */
  order_id: string;
  /** 1 to 5. */
  rating: number;
  title: string | null;
  body: string;
  /** As the customer chose to sign it, e.g. "Priya M.". */
  author_name: string;
  /** Optional, e.g. "Vancouver". */
  author_location: string | null;
  status: ReviewStatus;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

/** What the review form hands the store; id, status and timestamps are set there. */
export type NewReview = Omit<AdminReview, "id" | "status" | "created_at" | "updated_at">;

/** How a coupon's `discount_amount` is read. */
export type CouponDiscountType = "amount" | "percent";

/**
 * Discount code: a flat amount or a percentage off. Applies once per order
 * when the cart subtotal (before shipping and tax) is at least `min_cart_value`.
 */
export interface AdminCoupon {
  id: string;
  /** Uppercase, unique; what the customer types. */
  code: string;
  /** Internal note, e.g. which campaign it's for. */
  description: string | null;
  discount_type: CouponDiscountType;
  /**
   * "amount": sum taken off the subtotal, in `currency`.
   * "percent": percentage of the subtotal taken off (0 < value <= 100).
   */
  discount_amount: number;
  /** Most a "percent" coupon can take off, in `currency`; null = no cap. Always null for "amount". */
  max_discount: number | null;
  /** Subtotal required before the coupon applies; 0 means no minimum. */
  min_cart_value: number;
  currency: string;
  is_active: boolean;
  /** ISO-8601 */
  created_at: string;
  /** ISO-8601 */
  updated_at: string;
}

export type AdminCouponInput = Omit<AdminCoupon, "id" | "created_at" | "updated_at">;
