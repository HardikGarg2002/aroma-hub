import { normalize } from "@/lib/search";
import type { AdminProduct } from "@/types/admin";

/**
 * Products matching every word of `query` in their name, code, inspiration or
 * collections, in the order given. Unlike the storefront search this includes
 * inactive products and matches inside words, so part of a code is enough.
 */
export function filterProducts(products: AdminProduct[], query: string): AdminProduct[] {
  if (!query.trim()) return products;
  const tokens = normalize(query).split(" ").filter(Boolean);
  // Only punctuation: nothing it could match.
  if (!tokens.length) return [];

  return products.filter((p) => {
    const text = normalize([p.name, p.product_code, p.inspired_by ?? "", ...p.collection_names].join(" "));
    return tokens.every((t) => text.includes(t));
  });
}
