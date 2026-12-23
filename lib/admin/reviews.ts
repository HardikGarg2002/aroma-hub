import { ORDERS_SOURCE } from "./data-source";
import * as mock from "./reviews.mock";
import * as db from "./reviews.supabase";

/**
 * Review store. Reviews belong to orders (the order is what makes a review a
 * verified purchase), so they follow ADMIN_ORDERS_SOURCE, falling back to
 * ADMIN_DATA_SOURCE -- see lib/admin/data-source.ts. With mock orders, review
 * links point at mock orders and the reviews stay in memory too.
 */

const impl = ORDERS_SOURCE === "supabase" ? db : mock;

export const listReviews = impl.listReviews;
export const listApprovedReviews = impl.listApprovedReviews;
export const listReviewsForOrder = impl.listReviewsForOrder;
export const createReview = impl.createReview;
export const setReviewStatus = impl.setReviewStatus;
