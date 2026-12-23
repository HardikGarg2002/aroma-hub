import type {
  AdminAddress,
  AdminTag,
  AdminTagGroup,
  AdminCollection,
  AdminCoupon,
  AdminOrder,
  AdminOrderItem,
  AdminProduct,
  AdminReview,
  AdminVariant,
  OrderStatus,
  PaymentStatus,
} from "./admin";

/**
 * Schema types for the Supabase client, matching
 * supabase/migrations/0001_admin_schema.sql.
 *
 * Derived from the Admin* types so the table shapes and the application types
 * can't drift apart. Note `numeric` columns arrive as strings over PostgREST,
 * which is why money fields widen to `number | string` on read.
 *
 * Regenerate from the live database with:
 *   npx supabase gen types typescript --project-id <id> > types/database.ts
 */

/** Columns the database fills in itself. */
type Generated = "id" | "created_at" | "updated_at";

type NumericRead<T, K extends keyof T> = Omit<T, K> & { [P in K]: number | string };

/**
 * `collection` moved to product_collections; `price`/`size_options` moved to
 * product_variants. What remains on the row is true of the scent itself.
 */
type ProductRow = Omit<
  AdminProduct,
  "collection_ids" | "collection_names" | "variants" | "tag_ids"
>;

interface ProductTagRow {
  product_id: string;
  tag_id: string;
  created_at: string;
}

type ProductVariantRow = NumericRead<
  AdminVariant & { product_id: string },
  "price" | "mrp"
>;

interface SiteSettingsRow {
  id: number;
  /** Partial SiteSettings; merged over the defaults in lib/settings. */
  data: Record<string, unknown>;
  updated_at: string;
}

interface ShippingSettingsRow {
  id: number;
  local_province: string;
  /** numeric columns come back as strings. */
  local_rate: number | string;
  standard_rate: number | string;
  free_from: number | string;
  updated_at: string;
}

interface ProductCollectionRow {
  product_id: string;
  collection_id: string;
  created_at: string;
}

type CouponRow = NumericRead<Omit<AdminCoupon, "max_discount">, "discount_amount" | "min_cart_value"> & {
  max_discount: number | string | null;
};
type OrderRow = NumericRead<
  Omit<AdminOrder, "items" | "shipping_address" | "status" | "payment_status">,
  "subtotal" | "shipping" | "tax" | "discount" | "total"
> & {
  status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_address: AdminAddress;
  items: AdminOrderItem[];
};

interface Table<Row extends Record<string, unknown>, Insert> {
  Row: Row;
  Insert: Insert & Partial<Pick<Row, Extract<Generated, keyof Row>>>;
  Update: Partial<Insert>;
  Relationships: [];
}

export interface Database {
  public: {
    Tables: {
      products: Table<ProductRow & Record<string, unknown>, Omit<ProductRow, Generated>>;
      product_variants: Table<
        ProductVariantRow & Record<string, unknown>,
        Omit<AdminVariant, "id"> & { product_id: string }
      >;
      product_collections: Table<
        ProductCollectionRow & Record<string, unknown>,
        Omit<ProductCollectionRow, "created_at">
      >;
      collections: Table<
        AdminCollection & Record<string, unknown>,
        Omit<AdminCollection, Generated>
      >;
      coupons: Table<CouponRow & Record<string, unknown>, Omit<CouponRow, Generated>>;
      tag_groups: Table<AdminTagGroup & Record<string, unknown>, Omit<AdminTagGroup, Generated>>;
      tags: Table<AdminTag & Record<string, unknown>, Omit<AdminTag, Generated>>;
      product_tags: Table<ProductTagRow & Record<string, unknown>, Omit<ProductTagRow, "created_at">>;
      site_settings: Table<
        SiteSettingsRow & Record<string, unknown>,
        Pick<SiteSettingsRow, "data"> & { id?: number; updated_at?: string }
      >;
      shipping_settings: Table<
        ShippingSettingsRow & Record<string, unknown>,
        Omit<ShippingSettingsRow, "id" | "updated_at" | "local_rate" | "standard_rate" | "free_from"> &
          Record<"local_rate" | "standard_rate" | "free_from", number> & { id?: number; updated_at?: string }
      >;
      reviews: Table<
        AdminReview & Record<string, unknown>,
        Omit<AdminReview, Generated | "status"> & { status?: AdminReview["status"] }
      >;
      // order_number has a database default (see 0004_checkout.sql).
      orders: Table<
        OrderRow & Record<string, unknown>,
        Omit<AdminOrder, Generated | "order_number"> & { order_number?: string }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      order_status: OrderStatus;
      payment_status: PaymentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
