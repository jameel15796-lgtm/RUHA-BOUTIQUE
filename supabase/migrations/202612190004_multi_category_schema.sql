-- RUHA BOUTIQUE — Phase 3 Multi-Category Extension (Single DB: Supabase Postgres ONLY)
-- Extends existing tables cleanly to support Women's Fashion (Everyday Edit & Signature Collection),
-- Jewellery, and Fashion Accessories. Leaves migrations 0001–0003 intact.

create type public.product_department as enum ('clothing', 'jewellery', 'accessories');
create type public.clothing_division as enum ('everyday', 'signature');
create type public.occasion_tag as enum (
  'everyday',
  'office-casual',
  'festive',
  'wedding-guest',
  'mehendi',
  'sangeet',
  'reception',
  'bridal',
  'special-celebrations'
);
create type public.price_tier as enum ('accessible', 'elevated', 'statement');

-- Extend collections with department & division (keep slug flexible across departments)
alter table public.collections
  alter column slug type text using slug::text;

alter table public.collections
  add column if not exists department public.product_department not null default 'clothing',
  add column if not exists division public.clothing_division;

-- Extend products with department, division, subcategory, occasions, jewellery & accessories fields
alter table public.products
  add column if not exists department public.product_department not null default 'clothing',
  add column if not exists division public.clothing_division,
  add column if not exists subcategory text,
  add column if not exists occasions public.occasion_tag[] not null default '{}',
  add column if not exists price_tier public.price_tier,
  add column if not exists material_status text not null default 'Confirmed upon enquiry',
  add column if not exists finish_status text not null default 'Confirmed upon enquiry',
  add column if not exists stone_details text not null default 'Confirmed upon enquiry',
  add column if not exists dimensions_text text not null default 'Confirmed upon enquiry',
  add column if not exists weight_text text not null default 'Confirmed upon enquiry',
  add column if not exists components text[] not null default '{}',
  add column if not exists care_instructions text not null default '',
  add column if not exists is_verified_spec boolean not null default false;

-- Indexes for fast multi-facet catalogue browsing (department, division, occasion, price tier)
create index if not exists idx_products_department_division_pub
  on public.products (department, division, is_published, is_featured);
create index if not exists idx_products_subcategory_pub
  on public.products (subcategory, is_published);
create index if not exists idx_products_occasions_gin
  on public.products using gin (occasions);
create index if not exists idx_products_price_tier
  on public.products (price_tier) where is_published = true;

-- Note on RLS: Existing Phase 1 separated `anon` / `authenticated` policies on
-- public.collections, public.products, and public.product_media govern all new rows
-- with zero `anon` calls to privileged functions.
