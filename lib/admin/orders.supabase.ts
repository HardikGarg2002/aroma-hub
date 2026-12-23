import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminOrder, NewOrder, OrderStatus, OrderSummary, OrderTaxRecord, PaymentStatus } from "@/types/admin";
import type { Database } from "@/types/database";

/**
 * Supabase-backed order store. Mirrors orders.mock.ts.
 *
 * `items` and `shipping_address` are jsonb snapshots taken at checkout, so
 * they come back already shaped like AdminOrderItem[] / AdminAddress.
 */

const TABLE = "orders";

/** Single literal, not a concatenation: the SDK statically parses this string. */
const COLUMNS =
  "id, order_number, status, payment_status, customer_name, customer_email, customer_phone, shipping_address, items, subtotal, shipping, tax, discount, total, currency, notes, coupon_code, payment_provider, payment_reference, created_at, updated_at" as const;

/** OrderSummary's columns: leaves out the address and other details lists don't show. */
const SUMMARY_COLUMNS =
  "id, order_number, status, payment_status, customer_name, customer_email, items, total, currency, created_at" as const;

/** OrderTaxRecord's columns: the amounts, plus the address for its province. */
const TAX_COLUMNS =
  "id, status, payment_status, subtotal, discount, shipping, tax, currency, created_at, shipping_address" as const;

/** postgres `numeric` arrives as a string over PostgREST; AdminOrder wants numbers. */
type Row = Database["public"]["Tables"]["orders"]["Row"];

function toOrder(row: Row): AdminOrder {
  return {
    ...row,
    items: row.items ?? [],
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    tax: Number(row.tax),
    discount: Number(row.discount),
    total: Number(row.total),
  };
}

const toSummary = (row: Pick<Row, keyof OrderSummary>): OrderSummary => ({
  ...row,
  items: row.items ?? [],
  total: Number(row.total),
});

/** Supabase's default cap on rows per request; anything past it is silently left out. */
const BATCH = 1000;

/**
 * Every row of a query, however many requests that takes. `fetchFrom` must
 * return rows from `offset` on in a stable, oldest-first order (so an order
 * placed meanwhile lands at the end), with the exact total count.
 */
async function fetchAll<T>(
  fetchFrom: (offset: number) => PromiseLike<{
    data: T[] | null;
    count: number | null;
    error: { message: string } | null;
  }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, count, error } = await fetchFrom(rows.length);
    if (error) throw new Error(`Failed to list orders: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data?.length || rows.length >= (count ?? 0)) return rows;
  }
}

/** Orders placed since `since` (ISO-8601), or all of them if null. Newest first. */
export async function listOrdersSince(since: string | null): Promise<OrderSummary[]> {
  const rows = await fetchAll((offset) => {
    const query = supabaseAdmin().from(TABLE).select(SUMMARY_COLUMNS, { count: "exact" });
    return (since ? query.gte("created_at", since) : query)
      .order("created_at")
      .order("id")
      .range(offset, offset + BATCH - 1);
  });
  return rows.map(toSummary).reverse();
}

/** Tax-relevant amounts of orders placed since `since` (ISO-8601), or of all orders if null. Newest first. */
export async function listOrderTaxSince(since: string | null): Promise<OrderTaxRecord[]> {
  const rows = await fetchAll((offset) => {
    const query = supabaseAdmin().from(TABLE).select(TAX_COLUMNS, { count: "exact" });
    return (since ? query.gte("created_at", since) : query)
      .order("created_at")
      .order("id")
      .range(offset, offset + BATCH - 1);
  });
  return rows
    .map(({ shipping_address, ...row }) => ({
      ...row,
      subtotal: Number(row.subtotal),
      discount: Number(row.discount),
      shipping: Number(row.shipping),
      tax: Number(row.tax),
      province: shipping_address?.province ?? "",
    }))
    .reverse();
}

/** One page of orders, newest first, optionally of a single status. Pages start at 1. */
export async function listOrdersPage(
  page: number,
  pageSize: number,
  status?: OrderStatus,
): Promise<OrderSummary[]> {
  const query = supabaseAdmin().from(TABLE).select(SUMMARY_COLUMNS);
  const { data, error } = await (status ? query.eq("status", status) : query)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) throw new Error(`Failed to list orders: ${error.message}`);
  return data.map(toSummary);
}

/** The status of every order, for counting. One small query rather than a count per status. */
export async function listOrderStatuses(): Promise<OrderStatus[]> {
  const rows = await fetchAll((offset) =>
    supabaseAdmin()
      .from(TABLE)
      .select("status", { count: "exact" })
      .order("created_at")
      .order("id")
      .range(offset, offset + BATCH - 1),
  );
  return rows.map((r) => r.status);
}

export async function getOrder(id: string): Promise<AdminOrder | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load order: ${error.message}`);
  return data ? toOrder(data) : null;
}

export async function updateOrderStatus(
  id: string,
  patch: { status: OrderStatus; payment_status: PaymentStatus },
): Promise<AdminOrder | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .update(patch)
    .eq("id", id)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw new Error(`Failed to update order: ${error.message}`);
  return data ? toOrder(data) : null;
}

export async function createOrder(input: NewOrder): Promise<AdminOrder> {
  const { data, error } = await supabaseAdmin().from(TABLE).insert(input).select(COLUMNS).single();
  if (error) throw new Error(`Failed to create order: ${error.message}`);
  return toOrder(data);
}

export async function getOrderByPaymentReference(reference: string): Promise<AdminOrder | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .eq("payment_reference", reference)
    .maybeSingle();

  if (error) throw new Error(`Failed to look up order: ${error.message}`);
  return data ? toOrder(data) : null;
}
