-- Point every flavor at its photo in the "flavors" bucket. Sources and licences are listed in the README.
update public.flavors f
set image_url = 'https://qtuvutjpgjwiivldbwfq.supabase.co/storage/v1/object/public/flavors/' || photo.file
from (values
  ('Banana Caramel',   'banana-caramel.webp'),
  ('Blueberry',        'blueberry.webp'),
  ('Chocolate',        'chocolate.webp'),
  ('Coconut',          'coconut.webp'),
  ('Cookies & Cream',  'cookies-and-cream.webp'),
  ('French Vanilla',   'vanilla.webp'),
  ('Fresh Strawberry', 'strawberry.webp'),
  ('Mango',            'mango.webp'),
  ('Matcha Green Tea', 'matcha.webp'),
  ('Mint',             'mint.webp'),
  ('Passion Fruit',    'passion-fruit.webp'),
  ('Peach',            'peach.webp'),
  ('Pistachio',        'pistachio.webp'),
  ('Raspberry',        'raspberry.webp'),
  ('Salted Caramel',   'salted-caramel.webp'),
  ('Tiramisu',         'tiramisu.webp')
) as photo (name_en, file)
where f.name_en = photo.name_en;
