-- RUHA BOUTIQUE — Strict Row Level Security (Default-Deny)
-- Phase 1 Fix: Separated `anon` and `authenticated` SELECT policies so anonymous
-- storefront visitors never invoke `public.is_admin()` (which is revoked from anon).

create or replace function public.current_auth_sub()
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(auth.jwt() ->> 'sub', '');
$$;

create or replace function public.is_admin()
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
      and p.role = 'admin'
  );
$$;

revoke all on function public.current_auth_sub() from public;
grant execute on function public.current_auth_sub() to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_media enable row level security;
alter table public.enquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.saved_items enable row level security;
alter table public.device_tokens enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES (authenticated only; role escalation strictly blocked)
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = public.current_auth_sub() or public.is_admin());

create policy "profiles_update_own_safe_fields"
  on public.profiles for update
  to authenticated
  using (id = public.current_auth_sub())
  with check (
    id = public.current_auth_sub()
    and role = (select p.role from public.profiles p where p.id = public.current_auth_sub())
  );

-- COLLECTIONS (separated anon vs authenticated SELECT policies)
create policy "collections_anon_read_active"
  on public.collections for select
  to anon
  using (is_active = true);

create policy "collections_auth_read_active_or_admin"
  on public.collections for select
  to authenticated
  using (is_active = true or public.is_admin());

create policy "collections_admin_write"
  on public.collections for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS (separated anon vs authenticated SELECT policies)
create policy "products_anon_read_published"
  on public.products for select
  to anon
  using (is_published = true);

create policy "products_auth_read_published_or_admin"
  on public.products for select
  to authenticated
  using (is_published = true or public.is_admin());

create policy "products_admin_write"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCT_MEDIA (separated anon vs authenticated SELECT policies)
create policy "product_media_anon_read_public"
  on public.product_media for select
  to anon
  using (
    visibility = 'public'
    and exists (
      select 1 from public.products p
      where p.id = product_media.product_id
        and p.is_published = true
    )
  );

create policy "product_media_auth_read_public_or_admin"
  on public.product_media for select
  to authenticated
  using (
    (visibility = 'public' and exists (
      select 1 from public.products p
      where p.id = product_media.product_id
        and p.is_published = true
    ))
    or public.is_admin()
  );

create policy "product_media_admin_write"
  on public.product_media for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ENQUIRIES (inserts exclusively via Cloudflare Workers)
create policy "enquiries_select_own_or_admin"
  on public.enquiries for select
  to authenticated
  using (user_id = public.current_auth_sub() or public.is_admin());

create policy "enquiries_admin_update"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- NEWSLETTER_SUBSCRIBERS (inserts exclusively via Cloudflare Workers)
create policy "newsletter_admin_read"
  on public.newsletter_subscribers for select
  to authenticated
  using (public.is_admin());

-- SAVED_ITEMS
create policy "saved_items_own_all"
  on public.saved_items for all
  to authenticated
  using (user_id = public.current_auth_sub())
  with check (user_id = public.current_auth_sub());

-- DEVICE_TOKENS
create policy "device_tokens_own_all"
  on public.device_tokens for all
  to authenticated
  using (user_id = public.current_auth_sub())
  with check (user_id = public.current_auth_sub());

-- AUDIT_LOGS (server writes via service_role only)
create policy "audit_logs_admin_select"
  on public.audit_logs for select
  to authenticated
  using (public.is_admin());
