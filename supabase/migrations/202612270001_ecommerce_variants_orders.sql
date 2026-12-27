-- RUHA BOUTIQUE — E-Commerce Variants (XS–5XL), Sale Modes & Orders/Payments Prep
-- Single database: Supabase Postgres ONLY (migrations 0001–202612220001 remain intact).
-- Purely additive / non-destructive: existing rows default to `sale_mode = 'enquiry_only'`
-- so no unverified product ever becomes falsely purchasable online.

-- 1. Sale mode, payment status & email verification columns
do $$
begin
  if not exists (select 1 from pg_type where typname = 'sale_mode') then
    create type public.sale_mode as enum ('standard', 'custom_made', 'wholesale', 'enquiry_only');
  end if;
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum (
      'pending_payment',
      'paid',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'refunded'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type public.payment_status as enum ('unpaid', 'pending', 'verified', 'failed', 'refunded');
  end if;
  if not exists (select 1 from pg_type where typname = 'return_request_type') then
    create type public.return_request_type as enum ('return', 'exchange');
  end if;
  if not exists (select 1 from pg_type where typname = 'return_request_status') then
    create type public.return_request_status as enum ('requested', 'approved', 'rejected', 'received', 'completed');
  end if;
end $$;

-- Track verified Email OTP timestamp on customer profiles
alter table public.profiles
  add column if not exists email_verified_at timestamptz;

-- Allow authenticated customers to create their own non-admin profile after OTP verification
drop policy if exists "profiles_insert_own_user_only" on public.profiles;
create policy "profiles_insert_own_user_only"
  on public.profiles for insert
  to authenticated
  with check (id = public.current_auth_sub() and role = 'user');

alter table public.products
  add column if not exists sale_mode public.sale_mode not null default 'enquiry_only',
  add column if not exists track_inventory boolean not null default true,
  add column if not exists wholesale_min_qty integer check (wholesale_min_qty is null or wholesale_min_qty >= 1);

-- 2. Normalized per-size variants (XS through 5XL, Free Size, Custom, jewellery sizes)
-- Supports individual sizes, optional per-size price overrides, and exact per-size stock.
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text unique,
  size_label text not null check (
    char_length(btrim(size_label)) between 1 and 32
    and size_label ~ '^[A-Za-z0-9 .:/-]+$'
  ),
  price_minor bigint check (price_minor is null or price_minor >= 0),
  currency_code char(3) check (currency_code is null or currency_code ~ '^[A-Z]{3}$'),
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, size_label)
);

create index if not exists idx_product_variants_product_active
  on public.product_variants (product_id, is_active, sort_order);

-- 3. Orders & line items (writes strictly via Cloudflare Workers `service_role` only)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id text references public.profiles(id) on delete set null,
  status public.order_status not null default 'pending_payment',
  currency_code char(3) not null default 'INR' check (currency_code ~ '^[A-Z]{3}$'),
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  shipping_minor bigint not null default 0 check (shipping_minor >= 0),
  tax_minor bigint not null default 0 check (tax_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  payment_provider text check (payment_provider is null or payment_provider in ('razorpay', 'stripe')),
  payment_method text not null default 'online' check (payment_method = 'online'),
  payment_status public.payment_status not null default 'pending',
  provider_order_id text unique,
  provider_payment_id text unique,
  stock_decremented_at timestamptz,
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  customer_phone text not null check (char_length(regexp_replace(customer_phone, '\D', '', 'g')) between 7 and 16),
  customer_email text check (customer_email is null or char_length(customer_email) <= 160),
  shipping_address jsonb not null default '{}'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status_created
  on public.orders (status, created_at desc);
create index if not exists idx_orders_stock_pending
  on public.orders (stock_decremented_at)
  where stock_decremented_at is null;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  reference_code text not null,
  product_name text not null,
  size_label text,
  quantity integer not null check (quantity > 0 and quantity <= 100),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  line_total_minor bigint not null check (line_total_minor >= 0),
  currency_code char(3) not null check (currency_code ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id
  on public.order_items (order_id);

-- 4. Idempotent payment webhook event log (server `service_role` only)
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('razorpay', 'stripe')),
  event_id text not null,
  order_id uuid references public.orders(id) on delete set null,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);

-- 5. Enable strict default-deny RLS on all new tables
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_events enable row level security;

-- PRODUCT_VARIANTS (separated anon vs authenticated SELECT policies; anon never calls private.is_admin())
drop policy if exists "product_variants_anon_read_public" on public.product_variants;
create policy "product_variants_anon_read_public"
  on public.product_variants for select
  to anon
  using (
    is_active = true
    and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id
        and p.is_published = true
        and p.is_archived = false
    )
  );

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
    or private.is_admin()
  );

drop policy if exists "product_variants_admin_write" on public.product_variants;
create policy "product_variants_admin_write"
  on public.product_variants for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- ORDERS (owner or admin SELECT only; writes exclusively via Cloudflare Workers `service_role`)
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  to authenticated
  using (user_id = public.current_auth_sub() or private.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- ORDER_ITEMS (visible only to order owner or admin; writes exclusively via `service_role`)
drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = public.current_auth_sub() or private.is_admin())
    )
  );

-- PAYMENT_EVENTS (admin read only; writes exclusively via verified webhook handler / `service_role`)
drop policy if exists "payment_events_admin_select" on public.payment_events;
create policy "payment_events_admin_select"
  on public.payment_events for select
  to authenticated
  using (private.is_admin());

-- 6. Order-linked Return & Exchange Requests (manageable via future Admin Panel)
create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  order_id uuid not null references public.orders(id) on delete cascade,
  order_item_id uuid references public.order_items(id) on delete set null,
  user_id text not null references public.profiles(id) on delete cascade,
  request_type public.return_request_type not null,
  requested_size text check (
    requested_size is null
    or (char_length(btrim(requested_size)) between 1 and 32 and requested_size ~ '^[A-Za-z0-9 .:/-]+$')
  ),
  reason text not null check (char_length(btrim(reason)) between 5 and 1000),
  status public.return_request_status not null default 'requested',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_return_requests_user_created
  on public.return_requests (user_id, created_at desc);
create index if not exists idx_return_requests_order_id
  on public.return_requests (order_id);

alter table public.return_requests enable row level security;

drop policy if exists "return_requests_select_own_or_admin" on public.return_requests;
create policy "return_requests_select_own_or_admin"
  on public.return_requests for select
  to authenticated
  using (user_id = public.current_auth_sub() or private.is_admin());

drop policy if exists "return_requests_insert_own_order" on public.return_requests;
create policy "return_requests_insert_own_order"
  on public.return_requests for insert
  to authenticated
  with check (
    user_id = public.current_auth_sub()
    and status = 'requested'
    and exists (
      select 1 from public.orders o
      where o.id = return_requests.order_id
        and o.user_id = public.current_auth_sub()
    )
  );

drop policy if exists "return_requests_admin_update" on public.return_requests;
create policy "return_requests_admin_update"
  on public.return_requests for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Keep updated_at current on new mutable tables (reuses existing public.touch_updated_at())
drop trigger if exists trg_product_variants_updated on public.product_variants;
create trigger trg_product_variants_updated before update on public.product_variants
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_return_requests_updated on public.return_requests;
create trigger trg_return_requests_updated before update on public.return_requests
  for each row execute function public.touch_updated_at();

-- Supporting FK indexes for fast joins & clean Supabase performance advisors
create index if not exists idx_order_items_product_id on public.order_items (product_id) where product_id is not null;
create index if not exists idx_order_items_variant_id on public.order_items (variant_id) where variant_id is not null;
create index if not exists idx_payment_events_order_id on public.payment_events (order_id) where order_id is not null;
create index if not exists idx_return_requests_order_item_id on public.return_requests (order_item_id) where order_item_id is not null;

comment on table public.orders is
  'Online payment only (NO Cash on Delivery). Never mark status=paid or payment_status=verified without signed gateway webhook confirmation via service_role.';
