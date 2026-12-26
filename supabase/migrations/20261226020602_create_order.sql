-- Orders are created by the database itself: it looks up every price, adds up the total and saves the
-- order with all of its lines in one go, as "waiting for payment". The browser only says what was picked.
-- This file only adds things, so the version of the site that is still online keeps working.

begin;

-- 1. What a bank transfer needs to be matched with its order.
alter table public.orders
  add column if not exists payment_code       text,
  add column if not exists payment_expires_at timestamptz,
  add column if not exists paid_at            timestamptz;

comment on column public.orders.payment_code is 'What the customer writes in the bank transfer. Unique for every order.';
comment on column public.orders.payment_status is 'pending: no money yet. completed: the shop has received the money.';

create unique index if not exists orders_payment_code_key on public.orders (payment_code);
create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders add constraint orders_payment_status_check check (payment_status in ('pending', 'completed'));

-- 2. The account that the money goes to. One row at most; only the dashboard (service role) can change it.
create table if not exists public.shop_bank_account (
  id             boolean primary key default true check (id),
  bank_bin       text not null check (bank_bin ~ '^[0-9]{6}$'),
  bank_name      text not null check (bank_name <> ''),
  account_number text not null check (account_number ~ '^[0-9A-Za-z]{4,19}$'),
  account_name   text not null check (account_name <> '')
);
comment on column public.shop_bank_account.bank_bin is 'Six digits that stand for the bank in a VietQR code, such as 970436 for Vietcombank.';

alter table public.shop_bank_account enable row level security;
revoke all on public.shop_bank_account from anon, authenticated;
grant select on public.shop_bank_account to authenticated;
drop policy if exists "Customers can see where to pay" on public.shop_bank_account;
create policy "Customers can see where to pay" on public.shop_bank_account for select to authenticated using (true);

-- 3. Functions that work with more rights than the visitor live here, where the API cannot reach them.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- A custom mix with today's names and prices. Takes {"vessel", "scoops": [flavor id], "toppings": [topping id]}.
create or replace function private.price_mix(p_mix jsonb) returns jsonb
language plpgsql stable set search_path = ''
as $$
declare
  v_scoops   jsonb;
  v_toppings jsonb;
begin
  if jsonb_typeof(p_mix -> 'scoops') is distinct from 'array'
    or jsonb_typeof(p_mix -> 'toppings') is distinct from 'array'
    or coalesce(p_mix ->> 'vessel', '') not in ('cone', 'cup') then
    raise exception 'invalid_items';
  end if;
  if jsonb_array_length(p_mix -> 'scoops') not between 1 and 3 or jsonb_array_length(p_mix -> 'toppings') > 6 then
    raise exception 'invalid_items';
  end if;

  select jsonb_agg(jsonb_build_object('flavor_id', f.id, 'name', f.name, 'name_en', f.name_en, 'price', f.price, 'price_usd', f.price_usd) order by s.position)
    into v_scoops
    from jsonb_array_elements_text(p_mix -> 'scoops') with ordinality as s (id, position)
    join public.flavors f on f.id = s.id::uuid;

  -- Two of the same topping would be one topping in the mixer, so they count as a mistake.
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'name_en', t.name_en, 'price', t.price, 'price_usd', t.price_usd) order by p.position), '[]')
    into v_toppings
    from (select id, min(position) as position from jsonb_array_elements_text(p_mix -> 'toppings') with ordinality as e (id, position) group by id) p
    join public.toppings t on t.id = p.id and t.is_available;

  if coalesce(jsonb_array_length(v_scoops), 0) <> jsonb_array_length(p_mix -> 'scoops')
    or jsonb_array_length(v_toppings) <> jsonb_array_length(p_mix -> 'toppings') then
    raise exception 'item_unavailable';
  end if;
  return jsonb_build_object('vessel', p_mix ->> 'vessel', 'scoops', v_scoops, 'toppings', v_toppings);
end;
$$;

-- p_items: [{"flavor_id", "quantity"} or {"mix", "quantity"}]. p_expected_total: what the customer saw, in đồng.
create or replace function private.create_order(
  p_items jsonb, p_customer_name text, p_email text, p_phone text, p_address text,
  p_shipping_method public.shipping_method, p_expected_total numeric
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_user         uuid := (select auth.uid());
  v_order_id     uuid;
  v_item         jsonb;
  v_quantity     integer;
  v_flavor_id    uuid;
  v_mix          jsonb;
  v_price        numeric;
  v_price_usd    numeric;
  v_lines        jsonb := '[]';
  v_subtotal     numeric := 0;
  v_subtotal_usd numeric := 0;
  -- The same fees as SHIPPING_FEES in src/lib/checkout.ts. If they ever differ, the total check below stops the order.
  v_fee          numeric := case p_shipping_method when 'express' then 30000 else 15000 end;
  v_fee_usd      numeric := case p_shipping_method when 'express' then 1.20 else 0.60 end;
begin
  if v_user is null then
    raise exception 'not_signed_in';
  end if;

  p_customer_name := trim(p_customer_name);
  p_email := trim(p_email);
  p_phone := trim(p_phone);
  p_address := trim(p_address);
  if p_shipping_method is null
    or coalesce(length(p_customer_name), 0) not between 1 and 255
    or coalesce(length(p_email), 0) not between 3 and 255 or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+$'
    or coalesce(p_phone, '') !~ '^[0-9+(). -]{8,20}$'
    or coalesce(length(p_address), 0) not between 1 and 500 then
    raise exception 'invalid_customer';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'invalid_items';
  end if;
  if jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'invalid_items';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity is null or v_quantity not between 1 and 99 then
      raise exception 'invalid_items';
    end if;

    if v_item ? 'mix' then
      v_mix := private.price_mix(v_item -> 'mix');
      -- A custom mix is filed under its bottom scoop; `mix` holds everything that is in it.
      v_flavor_id := (v_mix #>> '{scoops,0,flavor_id}')::uuid;
      select sum((part ->> 'price')::numeric), sum((part ->> 'price_usd')::numeric)
        into v_price, v_price_usd
        from jsonb_array_elements((v_mix -> 'scoops') || (v_mix -> 'toppings')) as part;
    else
      v_mix := null;
      v_flavor_id := null;
      select f.id, f.price, f.price_usd into v_flavor_id, v_price, v_price_usd
        from public.flavors f where f.id = (v_item ->> 'flavor_id')::uuid;
      if v_flavor_id is null then
        raise exception 'item_unavailable';
      end if;
    end if;

    v_subtotal := v_subtotal + v_price * v_quantity;
    v_subtotal_usd := v_subtotal_usd + v_price_usd * v_quantity;
    v_lines := v_lines || jsonb_build_object('flavor_id', v_flavor_id, 'quantity', v_quantity, 'price', v_price, 'price_usd', v_price_usd, 'mix', v_mix);
  end loop;

  -- Never ask for another amount than the one the customer agreed to.
  if p_expected_total is distinct from v_subtotal + v_fee then
    raise exception 'price_changed';
  end if;

  insert into public.orders (
    user_id, customer_name, email, phone, address, shipping_method, shipping_fee, shipping_fee_usd,
    subtotal, subtotal_usd, total, total_usd, payment_method, payment_status, order_status_id, payment_code, payment_expires_at
  ) values (
    v_user, p_customer_name, p_email, p_phone, p_address, p_shipping_method, v_fee, v_fee_usd,
    v_subtotal, v_subtotal_usd, v_subtotal + v_fee, v_subtotal_usd + v_fee_usd, 'qr', 'pending', 1,
    -- Letters and digits only, because banks drop everything else from the transfer message.
    'SH' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)), now() + interval '24 hours'
  ) returning id into v_order_id;

  insert into public.order_items (order_id, flavor_id, quantity, price, price_usd, total, total_usd, mix)
    select v_order_id, l.flavor_id, l.quantity, l.price, l.price_usd, l.price * l.quantity, l.price_usd * l.quantity, l.mix
    from jsonb_to_recordset(v_lines) as l (flavor_id uuid, quantity integer, price numeric, price_usd numeric, mix jsonb);

  return v_order_id;
end;
$$;

-- What the site calls. It has no rights of its own; private.create_order checks who is asking.
create or replace function public.create_order(
  p_items jsonb, p_customer_name text, p_email text, p_phone text, p_address text,
  p_shipping_method public.shipping_method, p_expected_total numeric
) returns uuid
language sql security invoker set search_path = ''
as $$
  select private.create_order(p_items, p_customer_name, p_email, p_phone, p_address, p_shipping_method, p_expected_total);
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.create_order(jsonb, text, text, text, text, public.shipping_method, numeric) from public, anon;
grant execute on function private.create_order(jsonb, text, text, text, text, public.shipping_method, numeric) to authenticated;
grant execute on function public.create_order(jsonb, text, text, text, text, public.shipping_method, numeric) to authenticated;

-- 4. Changing payment_status to "completed" is all it takes to mark an order as paid, by hand now and by a
--    payment gateway later: the time is noted, and an order that was waiting moves on to "processing".
create or replace function private.on_order_update() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := timezone('utc'::text, now());
  if new.payment_status = 'completed' and old.payment_status <> 'completed' then
    new.paid_at := coalesce(new.paid_at, now());
    if new.order_status_id = 1 then
      new.order_status_id := 2;
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function private.on_order_update() from public, anon, authenticated;
drop trigger if exists on_order_update on public.orders;
create trigger on_order_update before update on public.orders for each row execute function private.on_order_update();

-- Tell the API about the new function, table and columns.
notify pgrst, 'reload schema';

commit;

