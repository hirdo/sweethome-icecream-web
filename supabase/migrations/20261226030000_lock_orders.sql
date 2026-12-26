-- From here on private.create_order is the only way to add an order, so nobody can send in prices of their
-- own or an order that says it is already paid.
-- Run this only once the version of the site that uses create_order is online: the older version writes to
-- these tables by itself and would no longer be able to take orders.

begin;

drop policy if exists "Enable insert for authenticated users" on public.orders;
drop policy if exists "Enable insert order items for authenticated users" on public.order_items;

revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

commit;

