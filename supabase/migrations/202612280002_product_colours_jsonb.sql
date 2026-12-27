-- RUHA BOUTIQUE — Structured Multi-Colour Persistence on public.products
-- Single database: Supabase Postgres ONLY.
-- Purely additive & backward-compatible: keeps existing `color_summary text` intact
-- (synced automatically to human-readable colour names) so all existing storefront
-- views, search, WhatsApp messages, and filters continue working unchanged.
-- Stores structured shades as `[{"name": "Maroon", "hex": "#6D1A2B", "family": "Red & Maroon", "isCustom": false}]`.
-- Zero schema deletions, zero RLS/auth/role changes.

alter table public.products
  add column if not exists colors jsonb not null default '[]'::jsonb;

alter table public.products
  drop constraint if exists chk_products_colors_is_array;

alter table public.products
  add constraint chk_products_colors_is_array
  check (jsonb_typeof(colors) = 'array');

create index if not exists idx_products_colors_gin
  on public.products using gin (colors);

comment on column public.products.colors is
  'Structured array of selected colour shades [{name, hex, family?, isCustom?}]. color_summary stays synced for human-readable storefront text.';
