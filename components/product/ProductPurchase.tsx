"use client";

import { useState } from "react";
import { cartKey, useCartStore } from "@/lib/cart/store";
import { formatMoney } from "@/lib/admin/format";
import { cn } from "@/lib/cn";
import { whatsappLink, type SiteSettings } from "@/types/settings";
import { defaultSize, isSizeInStock, type CartProductInput } from "@/components/cart/CartControl";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { Price } from "@/components/product/Price";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/**
 * Price, size selection and add-to-cart for the product page. The price
 * follows the chosen size. Once that size is in the cart, the button becomes
 * a stepper plus a shortcut to the cart. With WhatsApp set up, an enquiry
 * button pre-fills the product, size and page link.
 */
export function ProductPurchase({
  product,
  whatsapp,
}: {
  product: CartProductInput;
  whatsapp?: SiteSettings["whatsapp"] | null;
}) {
  const [size, setSize] = useState(() => defaultSize(product));
  const chosen = product.variants.find((v) => v.size === size);
  const inStock = chosen?.in_stock ?? false;
  const key = cartKey(product.id, size);
  const quantity = useCartStore((s) => s.items.find((i) => i.key === key)?.quantity ?? 0);
  const addItem = useCartStore((s) => s.addItem);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const open = useCartStore((s) => s.open);

  if (!size) {
    return <p className="text-[15px] text-muted">Currently unavailable.</p>;
  }

  const enquiry = whatsapp
    ? whatsappLink(
        whatsapp,
        whatsapp.product_message.replaceAll("{product}", product.name).replaceAll("{size}", size).replaceAll("{link}", ""),
      )
    : null;

  const add = () => {
    // Price the size the shopper chose, not the product's "from" price.
    if (!chosen?.in_stock) return;
    addItem({
      product_id: product.id,
      name: product.name,
      size,
      image_url: product.image_url,
      unit_price: chosen.price,
      currency: product.currency,
    });
    open();
  };

  return (
    <div className="space-y-6">
      <Price
        price={chosen?.price ?? product.price}
        mrp={chosen?.mrp ?? product.price}
        currency={product.currency}
        size="lg"
        showSaving
        className="mb-10"
      />

      <fieldset>
        <legend className="label mb-3 block text-muted">Size</legend>
        <div role="radiogroup" className="flex flex-wrap gap-2">
          {product.size_options.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={s === size}
              onClick={() => setSize(s)}
              className={cn(
                "min-w-20 border px-4 py-2.5 text-[13px] tracking-wide transition-colors",
                s === size ? "border-ink bg-ink text-bone" : "border-line hover:border-ink",
                // Still selectable, so the shopper can see it's sold out and enquire.
                !isSizeInStock(product, s) && "line-through decoration-1 opacity-60",
              )}
            >
              {s}
              {!isSizeInStock(product, s) && <span className="sr-only"> (sold out)</span>}
            </button>
          ))}
        </div>
      </fieldset>

      {!inStock ? (
        <p
          role="status"
          className="flex h-14 w-full items-center justify-center border border-line text-[12px] font-medium uppercase tracking-[0.18em] text-muted"
        >
          {product.size_options.length > 1 ? `${size} is sold out` : "Sold out"}
        </p>
      ) : quantity > 0 ? (
        <div className="flex flex-wrap items-stretch gap-3">
          <QuantityStepper
            quantity={quantity}
            onChange={(next) => setQuantity(key, next)}
            label={`${product.name} ${size}`}
            className="h-14 w-40"
          />
          <button
            type="button"
            onClick={open}
            className="flex-1 border border-ink px-6 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-bone"
          >
            View cart
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={add}
          className="flex h-14 w-full items-center justify-center gap-3 bg-ink text-[12px] font-medium uppercase tracking-[0.18em] text-bone transition-opacity hover:opacity-90"
        >
          Add to cart
          <span aria-hidden className="h-px w-6 bg-bone/50" />
          <span className="tabular-nums">{formatMoney(chosen?.price ?? product.price, product.currency)}</span>
        </button>
      )}

      {enquiry && (
        <a
          href={enquiry}
          target="_blank"
          rel="noopener noreferrer"
          // The page link is only known in the browser, so it's filled in on click.
          onClick={(e) => {
            if (!whatsapp) return;
            const text = whatsapp.product_message
              .replaceAll("{product}", product.name)
              .replaceAll("{size}", size)
              .replaceAll("{link}", window.location.href);
            const href = whatsappLink(whatsapp, text);
            if (href) e.currentTarget.href = href;
          }}
          className="group flex h-14 w-full items-center justify-center gap-3 border border-[#25D366] text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-[#25D366] hover:text-white"
        >
          <WhatsAppIcon className="h-5 w-5 text-[#25D366] transition-colors group-hover:text-white" />
          Enquire on WhatsApp
        </a>
      )}
    </div>
  );
}
