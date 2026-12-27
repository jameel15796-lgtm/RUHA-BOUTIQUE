-- RUHA BOUTIQUE — Complete Admin Panel Migration (Verified vs live project llfaufzdvwlydtrxxigt)
-- Single database: Supabase Postgres 17 ONLY.
-- PREREQUISITE: Apply `202612270001_ecommerce_variants_orders.sql` FIRST (creates
-- product_variants, orders, order_items, payment_events, return_requests, sale_mode, payment_status).
-- Purely additive / idempotent / non-destructive: zero existing rows deleted, RLS strengthened.
-- Matches live `api_security_hardening`: ALL privileged auth helpers live in `private` schema.

-- 1. Add 'staff' enum value safely (cast to text inside helper functions so single-transaction runs stay PG17-safe)
alter type public.app_role add value if not exists 'staff';

-- 2. Granular staff permissions column & private-schema RBAC helpers
alter table public.profiles
  add column if not exists permissions jsonb not null default '{}'::jsonb;

create or replace function private.is_staff_or_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select nullif(auth.jwt() ->> 'sub', ''))
      and p.role::text in ('admin', 'staff')
  );
$$;

create or replace function private.has_admin_permission(p_perm text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select nullif(auth.jwt() ->> 'sub', ''))
      and (
        p.role::text = 'admin'
        or (
          p.role::text = 'staff'
          and coalesce(p.permissions ->> p_perm, '') = 'true'
        )
      )
  );
$$;

create or replace function private.current_profile_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select nullif(auth.jwt() ->> 'sub', ''))
  limit 1;
$$;

create or replace function private.current_profile_permissions()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select p.permissions
  from public.profiles p
  where p.id = (select nullif(auth.jwt() ->> 'sub', ''))
  limit 1;
$$;

revoke all on function private.is_staff_or_admin() from public, anon;
grant execute on function private.is_staff_or_admin() to authenticated;

revoke all on function private.has_admin_permission(text) from public, anon;
grant execute on function private.has_admin_permission(text) to authenticated;

revoke all on function private.current_profile_role() from public, anon;
grant execute on function private.current_profile_role() to authenticated;

revoke all on function private.current_profile_permissions() from public, anon;
grant execute on function private.current_profile_permissions() to authenticated;

-- Fix existing reorder_product_media() to use private.has_admin_permission('products')
-- (live public.is_admin() has EXECUTE revoked from authenticated after api_security_hardening).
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
     and not private.has_admin_permission('products') then
    raise exception 'Admin or products staff permission required' using errcode = '42501';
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

-- 3. Harden profiles policies (SECURITY DEFINER private helpers prevent infinite RLS recursion
--    while strictly blocking self-escalation of role OR permissions)
drop policy if exists "profiles_update_own_safe_fields" on public.profiles;
create policy "profiles_update_own_safe_fields"
  on public.profiles for update
  to authenticated
  using (id = public.current_auth_sub() or private.is_admin())
  with check (
    private.is_admin()
    or (
      id = public.current_auth_sub()
      and role is not distinct from private.current_profile_role()
      and permissions is not distinct from private.current_profile_permissions()
    )
  );

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    id = public.current_auth_sub()
    or private.has_admin_permission('customers')
    or private.is_admin()
  );

-- 4. Extend products & collections for full Admin Panel control
alter table public.products
  add column if not exists sale_price_minor bigint check (sale_price_minor is null or sale_price_minor >= 0),
  add column if not exists is_best_seller boolean not null default false,
  add column if not exists low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0);

create index if not exists idx_products_best_seller_pub
  on public.products (is_best_seller, is_published, is_archived)
  where is_best_seller = true;

alter table public.collections
  add column if not exists image_url text not null default '',
  add column if not exists is_hidden boolean not null default false;

-- Update product/variant/media/collection policies (anon never calls private.*)
drop policy if exists "products_auth_read_published_or_admin" on public.products;
create policy "products_auth_read_published_or_admin"
  on public.products for select
  to authenticated
  using ((is_published = true and is_archived = false) or private.is_staff_or_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write"
  on public.products for all
  to authenticated
  using (private.has_admin_permission('products'))
  with check (private.has_admin_permission('products'));

drop policy if exists "product_variants_auth_read_public_or_admin" on public.product_variants;
create policy "product_variants_auth_read_public_or_admin"
  on public.product_variants for select
  to authenticated
  using (
    (is_active = true and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id
        and p.is_published = true
        and p.is_archived = false
    ))
    or private.is_staff_or_admin()
  );

drop policy if exists "product_variants_admin_write" on public.product_variants;
create policy "product_variants_admin_write"
  on public.product_variants for all
  to authenticated
  using (private.has_admin_permission('products') or private.has_admin_permission('inventory'))
  with check (private.has_admin_permission('products') or private.has_admin_permission('inventory'));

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
    or private.is_staff_or_admin()
  );

drop policy if exists "product_media_admin_write" on public.product_media;
create policy "product_media_admin_write"
  on public.product_media for all
  to authenticated
  using (private.has_admin_permission('products'))
  with check (private.has_admin_permission('products'));

drop policy if exists "collections_admin_write" on public.collections;
create policy "collections_admin_write"
  on public.collections for all
  to authenticated
  using (private.has_admin_permission('website'))
  with check (private.has_admin_permission('website'));

drop policy if exists "collections_anon_read_active" on public.collections;
create policy "collections_anon_read_active"
  on public.collections for select
  to anon
  using (is_active = true and is_hidden = false);

drop policy if exists "collections_auth_read_active_or_admin" on public.collections;
create policy "collections_auth_read_active_or_admin"
  on public.collections for select
  to authenticated
  using ((is_active = true and is_hidden = false) or private.is_staff_or_admin());

-- Orders, order_items, returns & enquiries scoped by staff permissions
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  to authenticated
  using (user_id = public.current_auth_sub() or private.has_admin_permission('orders') or private.has_admin_permission('reports'));

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders for update
  to authenticated
  using (private.has_admin_permission('orders'))
  with check (private.has_admin_permission('orders'));

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          o.user_id = public.current_auth_sub()
          or private.has_admin_permission('orders')
          or private.has_admin_permission('reports')
        )
    )
  );

drop policy if exists "return_requests_select_own_or_admin" on public.return_requests;
create policy "return_requests_select_own_or_admin"
  on public.return_requests for select
  to authenticated
  using (user_id = public.current_auth_sub() or private.has_admin_permission('returns'));

drop policy if exists "return_requests_admin_update" on public.return_requests;
create policy "return_requests_admin_update"
  on public.return_requests for update
  to authenticated
  using (private.has_admin_permission('returns'))
  with check (private.has_admin_permission('returns'));

drop policy if exists "payment_events_admin_select" on public.payment_events;
create policy "payment_events_admin_select"
  on public.payment_events for select
  to authenticated
  using (private.is_admin());

drop policy if exists "enquiries_select_own_or_admin" on public.enquiries;
create policy "enquiries_select_own_or_admin"
  on public.enquiries for select
  to authenticated
  using (user_id = public.current_auth_sub() or private.has_admin_permission('orders') or private.is_admin());

drop policy if exists "enquiries_admin_update" on public.enquiries;
create policy "enquiries_admin_update"
  on public.enquiries for update
  to authenticated
  using (private.has_admin_permission('orders') or private.is_admin())
  with check (private.has_admin_permission('orders') or private.is_admin());

-- 5. Website Management: Homepage Banners & Store Settings (COD permanently disabled at DB layer)
create table if not exists public.homepage_banners (
  id uuid primary key default gen_random_uuid(),
  eyebrow text not null default '',
  title text not null,
  subtitle text not null default '',
  image_url text not null,
  cta_label text not null default 'Explore Collection',
  cta_link text not null default '/collections',
  secondary_label text not null default '',
  secondary_link text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_homepage_banners_active_sort
  on public.homepage_banners (is_active, sort_order);

drop trigger if exists trg_homepage_banners_updated on public.homepage_banners;
create trigger trg_homepage_banners_updated before update on public.homepage_banners
  for each row execute function public.touch_updated_at();

alter table public.homepage_banners enable row level security;

drop policy if exists "homepage_banners_anon_read" on public.homepage_banners;
create policy "homepage_banners_anon_read"
  on public.homepage_banners for select
  to anon
  using (is_active = true);

drop policy if exists "homepage_banners_auth_read" on public.homepage_banners;
create policy "homepage_banners_auth_read"
  on public.homepage_banners for select
  to authenticated
  using (is_active = true or private.has_admin_permission('website'));

drop policy if exists "homepage_banners_admin_write" on public.homepage_banners;
create policy "homepage_banners_admin_write"
  on public.homepage_banners for all
  to authenticated
  using (private.has_admin_permission('website'))
  with check (private.has_admin_permission('website'));

create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by text references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Enforce COD disabled unconditionally at the table layer (applies to service_role too).
-- Uses pure JSONB equality so non-boolean values (e.g. "true", 1, null) are also rejected.
alter table public.store_settings
  drop constraint if exists chk_store_settings_cod_disabled;
alter table public.store_settings
  add constraint chk_store_settings_cod_disabled
  check (
    key is distinct from 'payment_settings'
    or (
      jsonb_typeof(value) = 'object'
      and (
        not (value ? 'cod_enabled')
        or value -> 'cod_enabled' = 'false'::jsonb
      )
    )
  );

create index if not exists idx_store_settings_updated_by
  on public.store_settings (updated_by) where updated_by is not null;

drop trigger if exists trg_store_settings_updated on public.store_settings;
create trigger trg_store_settings_updated before update on public.store_settings
  for each row execute function public.touch_updated_at();

alter table public.store_settings enable row level security;

drop policy if exists "store_settings_anon_read_public" on public.store_settings;
create policy "store_settings_anon_read_public"
  on public.store_settings for select
  to anon
  using (key in ('return_policy', 'payment_settings', 'announcement_bar'));

drop policy if exists "store_settings_auth_read" on public.store_settings;
create policy "store_settings_auth_read"
  on public.store_settings for select
  to authenticated
  using (
    key in ('return_policy', 'payment_settings', 'announcement_bar')
    or private.has_admin_permission('website')
    or private.is_admin()
  );

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write"
  on public.store_settings for all
  to authenticated
  using (private.has_admin_permission('website') or private.is_admin())
  with check (
    (private.has_admin_permission('website') or private.is_admin())
    and (
      key is distinct from 'payment_settings'
      or (
        jsonb_typeof(value) = 'object'
        and (
          not (value ? 'cod_enabled')
          or value -> 'cod_enabled' = 'false'::jsonb
        )
      )
    )
  );

insert into public.store_settings (key, value)
values
  ('return_policy', '{"window_days": 7, "allow_returns": true, "allow_exchanges": true, "custom_orders_returnable": false, "summary": "Eligible unworn items with original tags may be returned or exchanged via your verified account page. Custom-made and altered orders are final sale unless damaged or incorrect."}'::jsonb),
  ('payment_settings', '{"online_only": true, "cod_enabled": false, "currency": "INR"}'::jsonb)
on conflict (key) do nothing;

-- 6. Admin Activity Logs (Owner reads all; staff/admin can record their own actions)
drop policy if exists "audit_logs_admin_select" on public.audit_logs;
create policy "audit_logs_admin_select"
  on public.audit_logs for select
  to authenticated
  using (private.is_admin());

drop policy if exists "audit_logs_staff_insert" on public.audit_logs;
create policy "audit_logs_staff_insert"
  on public.audit_logs for insert
  to authenticated
  with check (private.is_staff_or_admin() and actor_id = public.current_auth_sub());

-- 7. Idempotent, atomic server-only stock decrement RPC (strictly service_role after verified webhook)
-- Ensure idempotency column exists even if orders table predated it
alter table public.orders
  add column if not exists stock_decremented_at timestamptz;

create or replace function public.decrement_order_stock(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stock_decremented_at timestamptz;
  v_payment_status public.payment_status;
  v_item record;
  v_variant_product_id uuid;
  v_stock integer;
  v_track_inventory boolean;
  v_updated int;
begin
  if coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'service_role required' using errcode = '42501';
  end if;

  if p_order_id is null then
    raise exception 'order_id is required' using errcode = '22023';
  end if;

  -- Lock the order row so concurrent webhook retries serialize cleanly.
  select o.stock_decremented_at, o.payment_status
    into v_stock_decremented_at, v_payment_status
  from public.orders o
  where o.id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found: %', p_order_id using errcode = 'P0002';
  end if;

  -- Strictly require verified payment before any stock deduction.
  if v_payment_status is distinct from 'verified' then
    raise exception 'Cannot decrement stock for order % with payment_status %',
      p_order_id, v_payment_status using errcode = '42501';
  end if;

  -- Idempotency guard: never deduct stock more than once for the same order.
  if v_stock_decremented_at is not null then
    return;
  end if;

  -- Deterministic lock ordering prevents deadlocks across concurrent overlapping orders.
  for v_item in
    select oi.id, oi.product_id, oi.variant_id, oi.quantity
    from public.order_items oi
    where oi.order_id = p_order_id
    order by oi.variant_id nulls last, oi.product_id nulls last, oi.id
  loop
    if v_item.variant_id is not null then
      select pv.product_id, pv.stock_quantity, p.track_inventory
        into v_variant_product_id, v_stock, v_track_inventory
      from public.product_variants pv
      join public.products p on p.id = pv.product_id
      where pv.id = v_item.variant_id
      for update of pv;

      if not found then
        raise exception 'Variant not found: %', v_item.variant_id using errcode = '22000';
      end if;

      -- Ensure order_item.product_id is present and matches the parent product of its variant_id
      -- even when inventory tracking is disabled or stock is unlimited.
      if v_item.product_id is null or v_item.product_id is distinct from v_variant_product_id then
        raise exception 'Order item % product_id % must be non-null and match variant % product_id %',
          v_item.id, v_item.product_id, v_item.variant_id, v_variant_product_id
          using errcode = '22000';
      end if;

      -- Skip deduction when inventory tracking is disabled or stock is NULL (unlimited).
      if coalesce(v_track_inventory, true) = false or v_stock is null then
        continue;
      end if;

      update public.product_variants pv
      set stock_quantity = pv.stock_quantity - v_item.quantity,
          updated_at = now()
      where pv.id = v_item.variant_id
        and pv.stock_quantity is not null
        and pv.stock_quantity >= v_item.quantity;
      get diagnostics v_updated = row_count;
      if v_updated = 0 then
        raise exception 'Insufficient variant stock for variant %', v_item.variant_id using errcode = '22000';
      end if;

    elsif v_item.product_id is not null then
      select p.stock_quantity, p.track_inventory
        into v_stock, v_track_inventory
      from public.products p
      where p.id = v_item.product_id
      for update;

      if not found then
        raise exception 'Product not found: %', v_item.product_id using errcode = '22000';
      end if;

      -- Skip deduction when inventory tracking is disabled or stock is NULL (unlimited).
      if coalesce(v_track_inventory, true) = false or v_stock is null then
        continue;
      end if;

      update public.products p
      set stock_quantity = p.stock_quantity - v_item.quantity,
          updated_at = now()
      where p.id = v_item.product_id
        and p.stock_quantity is not null
        and p.stock_quantity >= v_item.quantity;
      get diagnostics v_updated = row_count;
      if v_updated = 0 then
        raise exception 'Insufficient product stock for product %', v_item.product_id using errcode = '22000';
      end if;
    end if;
  end loop;

  -- Mark deducted strictly after every line item succeeds (rolls back automatically on any exception).
  update public.orders
  set stock_decremented_at = now(),
      updated_at = now()
  where id = p_order_id;
end;
$$;

revoke all on function public.decrement_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.decrement_order_stock(uuid) to service_role;

-- 8. Performance index on product_media uploaded_by FK
create index if not exists idx_product_media_uploaded_by
  on public.product_media (uploaded_by) where uploaded_by is not null;
