-- Percentage coupons must be under 100%.
--
-- 0010 allowed exactly 100, which makes every qualifying order cost $0:
-- PayPal can't charge that, and the goods would ship free. The admin form
-- and evaluateCoupon (lib/coupons.ts) now refuse it too; this is the
-- database's half.
--
-- Fails if a 100% coupon already exists: change or delete it first.
-- Run after 0010_coupon_percent.sql. Safe to re-run.

alter table public.coupons drop constraint if exists coupons_percent_range;

alter table public.coupons
  add constraint coupons_percent_range
  check (discount_type <> 'percent' or (discount_amount > 0 and discount_amount < 100));
