-- RUHA BOUTIQUE — Dress Lengths, Strict Department Isolation & Future Admin Fields
-- Single database: Supabase Postgres ONLY (migrations 0001–0004 remain intact).

create type public.dress_length as enum ('short', 'knee-length', 'midi', 'long');

-- Extend products with dress length, optional verified pricing, stock, and variants JSON
-- so future Admin Panel product creation assigns these fields with zero code changes.
alter table public.products
  add column if not exists dress_length public.dress_length,
  add column if not exists price_amount numeric(12, 2) check (price_amount is null or price_amount >= 0),
  add column if not exists currency_code text check (currency_code is null or currency_code ~ '^[A-Z]{3}$'),
  add column if not exists stock_quantity integer not null default 0 check (stock_quantity >= 0),
  add column if not exists variants jsonb not null default '[]'::jsonb;

-- Strictly prevent Printed Dresses and Premium Dresses from ever crossing departments
alter table public.products
  add constraint chk_products_dress_department_isolation check (
    not (subcategory = 'printed-dresses' and division = 'signature')
    and not (subcategory = 'premium-dresses' and division = 'everyday')
  );

-- Fast isolated listing queries by department division, subcategory, and dress length
create index if not exists idx_products_division_sub_length_pub
  on public.products (division, subcategory, dress_length, is_published, is_featured);

-- Note on RLS: Existing Phase 1 separated `anon` / `authenticated` policies on
-- public.products continue governing all reads/writes with default-deny security.
