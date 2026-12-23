-- Percentage coupons.
--
-- discount_type says how discount_amount is read:
--   'amount'  -- a flat sum off the subtotal, in the coupon's currency
--   'percent' -- a percentage of the subtotal (0 < value <= 100)
--
-- Existing coupons default to 'amount', so they behave exactly as before.
-- Safe to re-run.

alter table public.coupons
  add column if not exists discount_type text not null default 'amount';

do $$ begin
  alter table public.coupons
    add constraint coupons_discount_type_check
    check (discount_type in ('amount', 'percent'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.coupons
    add constraint coupons_percent_range
    check (discount_type <> 'percent' or (discount_amount > 0 and discount_amount <= 100));
exception when duplicate_object then null; end $$;
