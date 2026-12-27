-- RUHA BOUTIQUE — Idempotent Initial Collections / Categories Seed
-- Single database: Supabase Postgres ONLY.
-- Purely additive & idempotent: ON CONFLICT (slug) DO NOTHING guarantees zero duplicates
-- and never overwrites existing categories, product assignments, or admin customizations.
-- Zero schema, RLS, auth, role, or policy changes.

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
  -- Women's Fashion — Premium (division = 'signature')
  (
    'lehengas',
    'Lehenga',
    'Structured handcrafted lehenga ensembles for weddings, sangeet, reception, and bridal dressing.',
    'clothing',
    'signature',
    null,
    '/images/ref-lehenga-ivory-couture.jpg',
    10,
    true,
    false
  ),
  (
    'suits',
    'Suit',
    'Finely embroidered three-piece silk and festive suits crafted for milestone occasions.',
    'clothing',
    'signature',
    null,
    '/images/hero-campaign.jpg',
    20,
    true,
    false
  ),
  (
    'sarees',
    'Saree',
    'Heirloom borders and graceful luxury sarees conceived for timeless evening draping.',
    'clothing',
    'signature',
    null,
    '/images/ref-saree-arch.jpg',
    30,
    true,
    false
  ),
  (
    'premium-anarkali',
    'Anarkali',
    'Intricately embroidered floor-length Anarkali silhouettes crafted for celebrations.',
    'clothing',
    'signature',
    null,
    '/images/cat-premium-anarkali.jpg',
    40,
    true,
    false
  ),
  (
    'designer-dupattas',
    'Dupatta',
    'Scalloped heirloom drapes with delicate zari and floral needlework.',
    'clothing',
    'signature',
    null,
    '/images/cat-designer-dupattas.jpg',
    50,
    true,
    false
  ),
  (
    'premium-dresses',
    'Premium Dress',
    'Hand-embroidered, embellished, and occasion dresses across short, knee-length, midi, and long lengths.',
    'clothing',
    'signature',
    null,
    '/images/dress-premium-short.jpg',
    60,
    true,
    false
  ),

  -- Women's Fashion — Regular (division = 'everyday')
  (
    'printed-dresses',
    'Printed Dress',
    'Flared printed everyday silhouettes across Short, Knee-Length, Midi, and Long dress lengths.',
    'clothing',
    'everyday',
    null,
    '/images/cat-printed-maxi-dress.jpg',
    70,
    true,
    false
  ),

  -- Jewellery — Premium & Regular
  (
    'premium-jewellery',
    'Premium Jewellery',
    'Exclusive bridal, choker, jhumka, and heirloom statement jewellery pieces.',
    'jewellery',
    'signature',
    null,
    '/images/placeholder-necklace.svg',
    80,
    true,
    false
  ),
  (
    'regular-jewellery',
    'Regular Jewellery',
    'Lightweight, refined everyday earrings, jhumkas, necklaces, bangles, and rings.',
    'jewellery',
    'everyday',
    null,
    '/images/placeholder-earrings.svg',
    90,
    true,
    false
  ),

  -- Accessories (separate department)
  (
    'clutches',
    'Clutches',
    'Structured evening clutches curated for festive and occasion dressing.',
    'accessories',
    null,
    null,
    '/images/placeholder-accessories.svg',
    100,
    true,
    false
  ),
  (
    'potli-bags',
    'Potli Bags',
    'Soft drawstring evening bags suited to traditional Indian ensembles.',
    'accessories',
    null,
    null,
    '/images/placeholder-accessories.svg',
    110,
    true,
    false
  ),
  (
    'fashion-accessories',
    'Fashion Accessories',
    'Curated finishing accents for daily and festive wardrobes.',
    'accessories',
    null,
    null,
    '/images/social-detail-01.jpg',
    120,
    true,
    false
  ),
  (
    'occasion-accessories',
    'Occasion Accessories',
    'Coordinated finishing details crafted for weddings and receptions.',
    'accessories',
    null,
    null,
    '/images/placeholder-accessories.svg',
    130,
    true,
    false
  )
on conflict (slug) do nothing;
