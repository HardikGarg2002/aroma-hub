-- Cap on a percentage coupon's discount, e.g. "20% off, up to $50".
--
-- null means no cap. Only percentage coupons use it: a flat amount is its own
-- cap, so the app saves null for those.
-- Safe to re-run.

alter table public.coupons
  add column if not exists max_discount numeric(10, 2);

do $$ begin
  alter table public.coupons
    add constraint coupons_max_discount_positive
    check (max_discount is null or max_discount > 0);
exception when duplicate_object then null; end $$;
