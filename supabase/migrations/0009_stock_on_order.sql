-- Take stock off when a paid order is saved.
--
-- A trigger rather than app code, so the order and its stock change commit
-- together, and a retried checkout can't deduct twice: orders are unique per
-- payment_reference, so a second insert fails and takes its deduction with it.
--
-- Safe to re-run. Existing orders are not counted; only new ones are.

create or replace function public.deduct_order_stock()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Lock the rows in a fixed order first, so two orders sharing products
  -- queue up instead of deadlocking.
  perform 1
     from public.product_variants v
     join jsonb_to_recordset(new.items) as i(product_id uuid, size text, quantity integer)
       on i.product_id = v.product_id and i.size = v.size
    order by v.id
      for update of v;

  -- Floors at zero: the customer has already paid, so an order that oversells
  -- by a hair (two people buying the last bottle at once) must still be saved.
  update public.product_variants v
     set stock_quantity = greatest(v.stock_quantity - sold.quantity, 0)
    from (
      select i.product_id, i.size, sum(i.quantity)::integer as quantity
        from jsonb_to_recordset(new.items) as i(product_id uuid, size text, quantity integer)
       where i.quantity > 0
       group by i.product_id, i.size
    ) as sold
   where v.product_id = sold.product_id and v.size = sold.size;

  return null;
exception when others then
  -- Never lose a paid order over a stock count; the warning is in the logs.
  raise warning 'Stock not deducted for order %: %', new.order_number, sqlerrm;
  return null;
end $$;

drop trigger if exists orders_deduct_stock on public.orders;
create trigger orders_deduct_stock after insert on public.orders
  for each row when (new.payment_status = 'paid')
  execute function public.deduct_order_stock();
