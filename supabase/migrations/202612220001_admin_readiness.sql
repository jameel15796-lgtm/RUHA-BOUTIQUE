-- RUHA BOUTIQUE — Pre-Admin Architecture & Schema Preparation
-- Single database: Supabase Postgres ONLY (migrations 0001–0004 & 202612200001 remain intact).
-- Purely additive / non-destructive: zero rows deleted, zero deprecated columns dropped.

-- 1. Archive lifecycle on public.products (distinguishes archived from draft)
alter table public.products
  add column if not exists is_archived boolean not null default false,
  add column if not exists archived_at timestamptz;

-- Safe cleanup for any pre-existing records before enforcing archive timestamp invariant
update public.products
set archived_at = coalesce(updated_at, now())
where is_archived = true
  and archived_at is null;

update public.products
set archived_at = null
where is_archived = false
  and archived_at is not null;

alter table public.products
  drop constraint if exists chk_products_not_published_when_archived;

alter table public.products
  add constraint chk_products_not_published_when_archived
  check (not (is_published and is_archived));

alter table public.products
  drop constraint if exists chk_products_archived_at_consistent;

alter table public.products
  add constraint chk_products_archived_at_consistent
  check (
    (is_archived = true and archived_at is not null)
    or (is_archived = false and archived_at is null)
  );

-- Lightweight trigger: auto-records archived_at when archiving and clears it when unarchiving
create or replace function public.sync_product_archived_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_archived = true then
    if tg_op = 'INSERT' or old.is_archived = false or new.archived_at is null then
      new.archived_at := coalesce(new.archived_at, now());
    end if;
  else
    new.archived_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_products_archived_at on public.products;
create trigger trg_products_archived_at
  before insert or update of is_archived, archived_at on public.products
  for each row execute function public.sync_product_archived_at();

create index if not exists idx_products_lifecycle
  on public.products (is_archived, is_published, updated_at desc);

-- Update SELECT RLS policies so archived products & their media are never publicly exposed
drop policy if exists "products_anon_read_published" on public.products;
create policy "products_anon_read_published"
  on public.products for select
  to anon
  using (is_published = true and is_archived = false);

drop policy if exists "products_auth_read_published_or_admin" on public.products;
create policy "products_auth_read_published_or_admin"
  on public.products for select
  to authenticated
  using ((is_published = true and is_archived = false) or public.is_admin());

drop policy if exists "product_media_anon_read_public" on public.product_media;
create policy "product_media_anon_read_public"
  on public.product_media for select
  to anon
  using (
    visibility = 'public'
    and exists (
      select 1 from public.products p
      where p.id = product_media.product_id
        and p.is_published = true
        and p.is_archived = false
    )
  );

drop policy if exists "product_media_auth_read_public_or_admin" on public.product_media;
create policy "product_media_auth_read_public_or_admin"
  on public.product_media for select
  to authenticated
  using (
    (visibility = 'public' and exists (
      select 1 from public.products p
      where p.id = product_media.product_id
        and p.is_published = true
        and p.is_archived = false
    ))
    or public.is_admin()
  );

-- 2. Canonical price & currency design (price_minor + currency_code)
-- Issue #1: No cross-column CHECK constraint and no trigger modifying deprecated columns,
--           so future Admin updates to price_minor never fail against stale price_amount.
--           Non-negative constraint on price_minor is preserved (products_price_minor_check).
alter table public.products
  drop constraint if exists chk_products_price_columns_consistent;

-- Ensure currency_code defaults to INR (matches deprecated currency column default)
alter table public.products
  alter column currency_code set default 'INR';

-- Non-destructive currency_code backfill only where canonical value is NULL
update public.products
set currency_code = upper(btrim(currency))
where currency_code is null
  and currency is not null
  and upper(btrim(currency)) ~ '^[A-Z]{3}$';

-- Issue #2: Currency-aware backfill ONLY for supported 2-decimal currencies (INR, GBP, USD, CAD, AUD).
-- Zero-decimal (e.g. JPY, KRW) and three-decimal (e.g. KWD, BHD, OMR) currencies are intentionally skipped
-- so they are never mis-scaled. Existing non-null price_minor values are never overwritten.
update public.products
set price_minor = round(price_amount * 100)::bigint
where price_minor is null
  and price_amount is not null
  and upper(btrim(coalesce(currency_code, currency, 'INR'))) in ('INR', 'GBP', 'USD', 'CAD', 'AUD');

comment on column public.products.price_minor is
  'CANONICAL price in minor currency units (e.g. paise/cents). NULL means Price on enquiry. Must be >= 0.';
comment on column public.products.currency_code is
  'CANONICAL ISO 4217 currency code (default INR; e.g. INR, GBP, USD, CAD, AUD).';
comment on column public.products.price_amount is
  'DEPRECATED: kept intact for backward compatibility only. Future Admin Panel writes price_minor only.';
comment on column public.products.currency is
  'DEPRECATED: kept intact for backward compatibility only. Future Admin Panel writes currency_code only.';

-- 3. Flexible size validation for enquiries (XS, XL, XXL, Free Size, bangle/ring/chain sizes)
alter table public.enquiries
  drop constraint if exists enquiries_preferred_size_check;

alter table public.enquiries
  drop constraint if exists chk_enquiries_preferred_size_safe;

alter table public.enquiries
  add constraint chk_enquiries_preferred_size_safe
  check (
    preferred_size is null
    or (
      char_length(btrim(preferred_size)) between 1 and 32
      and preferred_size ~ '^[A-Za-z0-9 .:/-]+$'
    )
  );

-- 4. Optional nested categories support on public.collections (nullable; zero impact on existing rows)
alter table public.collections
  add column if not exists parent_id uuid references public.collections(id) on delete set null;

create index if not exists idx_collections_parent_id
  on public.collections (parent_id)
  where parent_id is not null;

-- 5. Atomic media reorder RPC for future Admin Panel (admin / service_role only)
-- Issue #3: Uses coalesce(current_setting('role', true), '') to avoid NULL bypass in PL/pgSQL,
--           enforces duplicate-ID & 50-item limits, enforces cross-product isolation,
--           and requires ordered IDs to cover ALL media rows for the product.
create or replace function public.reorder_product_media(
  p_product_id uuid,
  p_ordered_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_matched int;
  v_expected int;
  v_total int;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role'
     and not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  if p_product_id is null or p_ordered_ids is null or array_length(p_ordered_ids, 1) is null then
    raise exception 'product_id and non-empty ordered_ids are required' using errcode = '22023';
  end if;

  if array_length(p_ordered_ids, 1) > 50 then
    raise exception 'Cannot reorder more than 50 media items per request' using errcode = '22023';
  end if;

  if array_position(p_ordered_ids, null) is not null then
    raise exception 'NULL media IDs are not permitted' using errcode = '22023';
  end if;

  select count(distinct x) into v_expected from unnest(p_ordered_ids) as x;
  if v_expected <> array_length(p_ordered_ids, 1) then
    raise exception 'Duplicate media IDs are not permitted' using errcode = '22023';
  end if;

  select count(*) into v_total
  from public.product_media pm
  where pm.product_id = p_product_id;

  if v_expected <> v_total then
    raise exception 'ordered_ids must include all media items for the specified product' using errcode = '22023';
  end if;

  select count(*) into v_matched
  from public.product_media pm
  where pm.product_id = p_product_id
    and pm.id = any(p_ordered_ids);

  if v_matched <> v_expected then
    raise exception 'One or more media IDs do not belong to the specified product' using errcode = '22023';
  end if;

  update public.product_media pm
  set sort_order = ordered.ord::int - 1
  from unnest(p_ordered_ids) with ordinality as ordered(media_id, ord)
  where pm.id = ordered.media_id
    and pm.product_id = p_product_id;
end;
$$;

revoke all on function public.reorder_product_media(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_product_media(uuid, uuid[]) to authenticated, service_role;
