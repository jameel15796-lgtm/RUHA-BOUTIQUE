-- Non-sensitive initial collection seed (Women's Fashion, Jewellery & Accessories)
insert into public.collections (slug, title, short_description, department, division, sort_order, is_active)
values
  ('everyday-suits', 'Everyday Suits', 'Breathable, softly detailed silhouettes for daily elegance and relaxed gatherings.', 'clothing', 'everyday', 1, true),
  ('kurta-sets', 'Kurta Sets', 'Refined paired sets balancing comfort, poise, and subtle border interest.', 'clothing', 'everyday', 2, true),
  ('cotton-outfits', 'Cotton Outfits', 'Natural, easy-wearing weaves shaped for daytime comfort across seasons.', 'clothing', 'everyday', 3, true),
  ('casual-sarees', 'Casual Sarees', 'Lightweight drapes crafted for effortless office, brunch, and daytime dressing.', 'clothing', 'everyday', 4, true),
  ('suits', 'Signature Suits', 'Tailored silhouettes paired with delicately bordered sheer drapes and refined tonal needlework.', 'clothing', 'signature', 5, true),
  ('lehengas', 'Designer Lehengas', 'Structured skirt ensembles conceived for weddings, ceremonial evenings, and heirloom dressing.', 'clothing', 'signature', 6, true),
  ('sarees', 'Luxury Sarees', 'Fluid draped silhouettes framed by botanical needlework borders and restrained metallic highlights.', 'clothing', 'signature', 7, true),
  ('jewellery', 'Jewellery', 'Curated earrings, jhumkas, necklaces, bangles, rings, maang tikka, and bridal styling.', 'jewellery', null, 8, true),
  ('accessories', 'Fashion Accessories', 'Clutches, potli bags, dupattas, and occasion accents designed to complement every look.', 'accessories', null, 9, true)
on conflict (slug) do nothing;
