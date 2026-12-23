import { ORDERS_SOURCE } from "./data-source";
import * as mock from "./orders.mock";
import * as db from "./orders.supabase";

/**
 * Order store. Delegates to Supabase or to the in-memory sample data
 * depending on ADMIN_ORDERS_SOURCE (falling back to ADMIN_DATA_SOURCE) --
 * see lib/admin/data-source.ts.
 */

const impl = ORDERS_SOURCE === "supabase" ? db : mock;

export const listOrdersSince = impl.listOrdersSince;
export const listOrdersPage = impl.listOrdersPage;
export const listOrderTaxSince = impl.listOrderTaxSince;
export const listOrderStatuses = impl.listOrderStatuses;
export const getOrder = impl.getOrder;
export const updateOrderStatus = impl.updateOrderStatus;
export const createOrder = impl.createOrder;
export const getOrderByPaymentReference = impl.getOrderByPaymentReference;
