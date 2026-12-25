-- Makes custom mixes (/mix) orderable: a price list for toppings, a place to store the mix on an
-- order line, and a 16th flavor. Only adds things, and is safe to run more than once.

begin;

-- 1. Toppings. The id matches the 3D model and thumbnail of the same name in the app.
create table if not exists public.toppings (
  id           text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  name         text not null,
  name_en      text not null,
  category     text not null check (category in ('fruit', 'nut', 'sweet', 'sauce')),
  price        numeric(10, 2) not null check (price >= 0),
  price_usd    numeric(10, 2) not null check (price_usd >= 0),
  is_available boolean not null default true,
  created_at   timestamptz not null default now()
);

-- Everyone can read the price list; only the dashboard (service role) can change it.
alter table public.toppings enable row level security;
revoke all on public.toppings from anon, authenticated;
grant select on public.toppings to anon, authenticated;
drop policy if exists "Toppings are public" on public.toppings;
create policy "Toppings are public" on public.toppings for select to anon, authenticated using (true);

insert into public.toppings (id, name, name_en, category, price, price_usd) values
  ('strawberry',       'Dâu tây',           'Strawberry',       'fruit',  8000, 0.33),
  ('blueberry',        'Việt quất',         'Blueberry',        'fruit', 10000, 0.41),
  ('raspberry',        'Phúc bồn tử',       'Raspberry',        'fruit', 10000, 0.41),
  ('cherry',           'Cherry',            'Cherry',           'fruit',  5000, 0.20),
  ('banana',           'Chuối lát',         'Banana slices',    'fruit',  5000, 0.20),
  ('kiwi',             'Kiwi',              'Kiwi',             'fruit',  8000, 0.33),
  ('mango',            'Xoài hạt lựu',      'Diced mango',      'fruit',  8000, 0.33),
  ('almond',           'Hạnh nhân',         'Almonds',          'nut',    8000, 0.33),
  ('peanut',           'Đậu phộng',         'Peanuts',          'nut',    5000, 0.20),
  ('pistachio',        'Hạt dẻ cười',       'Pistachios',       'nut',   10000, 0.41),
  ('coconut',          'Dừa sấy',           'Coconut flakes',   'nut',    5000, 0.20),
  ('cookie',           'Bánh quy sô-cô-la', 'Chocolate cookie', 'sweet',  7000, 0.29),
  ('wafer',            'Bánh quế cuộn',     'Rolled wafer',     'sweet',  5000, 0.20),
  ('stick',            'Que sô-cô-la',      'Chocolate stick',  'sweet',  5000, 0.20),
  ('marshmallow',      'Marshmallow',       'Marshmallows',     'sweet',  5000, 0.20),
  ('sprinkle',         'Cốm màu',           'Sprinkles',        'sweet',  3000, 0.12),
  ('candy',            'Kẹo viên màu',      'Candy buttons',    'sweet',  5000, 0.20),
  ('chips',            'Sô-cô-la chip',     'Chocolate chips',  'sweet',  5000, 0.20),
  ('brownie',          'Bánh brownie',      'Brownie bites',    'sweet', 10000, 0.41),
  ('whip',             'Kem tươi',          'Whipped cream',    'sauce',  7000, 0.29),
  ('sauce-chocolate',  'Sốt sô-cô-la',      'Chocolate sauce',  'sauce',  5000, 0.20),
  ('sauce-caramel',    'Sốt caramel',       'Caramel sauce',    'sauce',  5000, 0.20),
  ('sauce-strawberry', 'Sốt dâu',           'Strawberry sauce', 'sauce',  5000, 0.20)
on conflict (id) do nothing;

-- 2. What is in a custom mix, with the names and prices at the time of the order:
--    {"vessel": "cone", "scoops": [{"flavor_id", "name", "name_en", "price", "price_usd"}],
--     "toppings": [{"id", "name", "name_en", "price", "price_usd"}]}
--    Null for a regular item. For a mix, flavor_id holds the bottom scoop.
alter table public.order_items add column if not exists mix jsonb;
alter table public.order_items drop constraint if exists order_items_mix_check;
alter table public.order_items add constraint order_items_mix_check check (
  mix is null or coalesce(
    case when jsonb_typeof(mix -> 'scoops') = 'array' and jsonb_typeof(mix -> 'toppings') = 'array'
      then mix ->> 'vessel' in ('cone', 'cup')
        and jsonb_array_length(mix -> 'scoops') between 1 and 3
        and jsonb_array_length(mix -> 'toppings') <= 6
        and pg_column_size(mix) < 8192
    end, false)
);

-- 3. The 16th flavor.
insert into public.flavors (name, name_en, description, description_en, price, price_usd, image_url, is_popular, is_new, is_dairy_free, is_gluten_free)
select 'Đào', 'Peach', 'Đào chín mọng, ngọt dịu và thơm mát', 'Ripe, juicy peaches with a gentle sweetness', 40000, 1.63, '/images/flavors/peach.webp', false, true, false, true
where not exists (select 1 from public.flavors where name_en = 'Peach');

-- Tell the API about the new table and column.
notify pgrst, 'reload schema';

commit;
