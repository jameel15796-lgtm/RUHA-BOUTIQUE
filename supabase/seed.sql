-- Non-sensitive initial collection seed (safe for development & fresh production DB)
insert into public.collections (slug, title, short_description, sort_order, is_active)
values
  ('suits', 'Suits', 'Tailored silhouettes paired with delicately bordered sheer drapes and refined tonal needlework.', 1, true),
  ('lehengas', 'Lehengas', 'Structured skirt ensembles conceived for weddings, ceremonial evenings, and heirloom dressing.', 2, true),
  ('sarees', 'Sarees', 'Fluid draped silhouettes framed by botanical needlework borders and restrained metallic highlights.', 3, true)
on conflict (slug) do nothing;
