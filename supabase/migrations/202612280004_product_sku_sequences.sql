-- RUHA BOUTIQUE — Atomic Category-Based SKU Sequence Allocation
-- Single database: Supabase Postgres ONLY.
-- LOCAL MIGRATION FILE — review & apply separately when ready (not auto-applied here).
--
-- Features:
-- 1. Independent sequential counters per prefix (SAR, SUT, LEH, ANK, DUP, JWL, DRS, CLU, POT, ACC, etc.).
-- 2. Race-condition-safe atomic increment via row-level lock on `public.sku_counters` so two
--    admins creating products simultaneously can NEVER receive the same SKU.
-- 3. `peek_next_product_sku(p_prefix)` provides read-only UI previews without burning sequence numbers.
-- 4. Strictly enforces `private.has_admin_permission('products')` (or `service_role`); revoked from `public` & `anon`.
-- 5. Preserves existing `public.products.reference_code UNIQUE` constraint untouched.

create table if not exists public.sku_counters (
  prefix text primary key check (prefix ~ '^[A-Z]{2,6}$'),
  last_value integer not null default 0 check (last_value >= 0),
  updated_at timestamptz not null default now()
);

alter table public.sku_counters enable row level security;

revoke all on table public.sku_counters from public, anon;
grant select on table public.sku_counters to authenticated, service_role;

drop policy if exists "sku_counters_admin_read" on public.sku_counters;
create policy "sku_counters_admin_read"
  on public.sku_counters
  for select
  to authenticated
  using (private.has_admin_permission('products'));

-- Read-only preview RPC for the Add New Product form (does NOT consume a sequence number)
create or replace function public.peek_next_product_sku(p_prefix text)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_prefix text := upper(btrim(coalesce(p_prefix, '')));
  v_counter integer := 0;
  v_max_existing integer := 0;
  v_next integer;
  v_candidate text;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role'
     and not private.has_admin_permission('products') then
    raise exception 'Products admin permission required' using errcode = '42501';
  end if;

  if v_prefix !~ '^[A-Z]{2,6}$' then
    raise exception 'Invalid SKU prefix: %', v_prefix using errcode = '22023';
  end if;

  select coalesce(last_value, 0)
    into v_counter
    from public.sku_counters
   where prefix = v_prefix;

  select coalesce(
    max((regexp_match(upper(reference_code), '^RUH-' || v_prefix || '-([0-9]+)$'))[1]::integer),
    0
  )
    into v_max_existing
    from public.products
   where upper(reference_code) ~ ('^RUH-' || v_prefix || '-[0-9]+$');

  v_next := greatest(coalesce(v_counter, 0), coalesce(v_max_existing, 0)) + 1;
  loop
    v_candidate := 'RUH-' || v_prefix || '-' || lpad(v_next::text, greatest(4, length(v_next::text)), '0');
    exit when not exists (
      select 1 from public.products where upper(reference_code) = upper(v_candidate)
    );
    v_next := v_next + 1;
  end loop;

  return v_candidate;
end;
$$;

revoke all on function public.peek_next_product_sku(text) from public, anon;
grant execute on function public.peek_next_product_sku(text) to authenticated, service_role;

-- Atomic allocator RPC used reliably at Save time (row-locks the prefix counter row)
create or replace function public.allocate_next_product_sku(p_prefix text)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_prefix text := upper(btrim(coalesce(p_prefix, '')));
  v_max_existing integer := 0;
  v_next integer;
  v_candidate text;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role'
     and not private.has_admin_permission('products') then
    raise exception 'Products admin permission required' using errcode = '42501';
  end if;

  if v_prefix !~ '^[A-Z]{2,6}$' then
    raise exception 'Invalid SKU prefix: %', v_prefix using errcode = '22023';
  end if;

  -- Ensure counter row exists before locking
  insert into public.sku_counters (prefix, last_value, updated_at)
  values (v_prefix, 0, now())
  on conflict (prefix) do nothing;

  -- Serialize concurrent allocations for the same prefix ONLY (independent per category)
  select last_value
    into v_next
    from public.sku_counters
   where prefix = v_prefix
     for update;

  select coalesce(
    max((regexp_match(upper(reference_code), '^RUH-' || v_prefix || '-([0-9]+)$'))[1]::integer),
    0
  )
    into v_max_existing
    from public.products
   where upper(reference_code) ~ ('^RUH-' || v_prefix || '-[0-9]+$');

  v_next := greatest(coalesce(v_next, 0), coalesce(v_max_existing, 0)) + 1;
  loop
    v_candidate := 'RUH-' || v_prefix || '-' || lpad(v_next::text, greatest(4, length(v_next::text)), '0');
    exit when not exists (
      select 1 from public.products where upper(reference_code) = upper(v_candidate)
    );
    v_next := v_next + 1;
  end loop;

  update public.sku_counters
     set last_value = v_next,
         updated_at = now()
   where prefix = v_prefix;

  return v_candidate;
end;
$$;

revoke all on function public.allocate_next_product_sku(text) from public, anon;
grant execute on function public.allocate_next_product_sku(text) to authenticated, service_role;
