-- RUHA BOUTIQUE — Seed Regular (Everyday) Women's Fashion Categories
-- Single database: Supabase Postgres ONLY.
-- Mirrors the Premium Women's Fashion categories cleanly in the Regular (`everyday`)
-- division so admins have: Lehenga, Suit, Saree, Anarkali, Dupatta, and Printed Dress.
-- Purely additive & idempotent (`ON CONFLICT (slug) DO NOTHING`).
-- Zero schema, RLS, auth, role, or existing row modifications.

insert into public.collections (
  slug,
  title,
  short_description,
  department,
  division,
  parent_id,
  image_url,
  sort_order,
  is_active,
  is_hidden
)
values
  (
    'regular-lehengas',
    'Lehenga',
    'Accessible, easy-to-wear lehenga sets curated for daytime celebrations and intimate gatherings.',
    'clothing',
    'everyday',
    null,
    '/images/collection-lehengas.jpg',
    62,
    true,
    false
  ),
  (
    'regular-suits',
    'Suit',
    'Everyday suits, kurta sets, and breathable cotton outfits crafted for daily elegance.',
    'clothing',
    'everyday',
    null,
    '/images/product-suit-01.jpg',
    64,
    true,
    false
  ),
  (
    'regular-sarees',
    'Saree',
    'Lightweight, airy sarees styled for office hours, daytime gatherings, and casual occasions.',
    'clothing',
    'everyday',
    null,
    '/images/collection-sarees.jpg',
    66,
    true,
    false
  ),
  (
    'anarkali',
    'Anarkali',
    'Lightweight flared everyday Anarkali silhouettes shaped for relaxed comfort and grace.',
    'clothing',
    'everyday',
    null,
    '/images/cat-regular-anarkali.jpg',
    68,
    true,
    false
  ),
  (
    'dupattas',
    'Dupatta',
    'Everyday patterned and bordered dupattas designed for effortless pairing with kurta sets and suits.',
    'clothing',
    'everyday',
    null,
    '/images/cat-regular-dupattas.jpg',
    69,
    true,
    false
  )
on conflict (slug) do nothing;
