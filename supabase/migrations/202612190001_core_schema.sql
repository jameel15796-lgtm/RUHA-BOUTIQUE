-- RUHA BOUTIQUE — Single Database Schema (Supabase Postgres ONLY; zero Firestore)
create extension if not exists pgcrypto;

create type public.app_role as enum ('user', 'admin');
create type public.collection_slug as enum ('suits', 'lehengas', 'sarees');
create type public.enquiry_status as enum ('new', 'contacted', 'confirmed', 'closed', 'archived');
create type public.media_visibility as enum ('public', 'private');

-- 1. Profiles (maps auth subject 1:1 — works for Supabase Auth & Firebase Third-Party Auth)
create table public.profiles (
  id text primary key,
  email text unique,
  phone text,
  full_name text not null default '',
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Collections
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug public.collection_slug not null unique,
  title text not null,
  short_description text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Products (Suits, Lehengas, Sarees)
create table public.products (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  slug text not null unique,
  collection_id uuid not null references public.collections(id) on delete restrict,
  name text not null,
  short_note text not null default '',
  description text not null default '',
  craftsmanship_note text not null default '',
  fabric_status text not null default 'Confirmed upon enquiry',
  embroidery_status text not null default 'Confirmed upon enquiry',
  availability_status text not null default 'Confirmed upon enquiry',
  badge_label text not null default 'Preview Study',
  color_summary text not null default '',
  sizes text[] not null default array['Small', 'Medium', 'Large'],
  price_minor bigint check (price_minor is null or price_minor >= 0),
  currency char(3) not null default 'INR',
  is_placeholder_preview boolean not null default true,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_by text references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Product Media (metadata only — binaries stored in Cloudflare R2)
create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  r2_object_key text not null unique,
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  byte_size bigint not null check (byte_size > 0 and byte_size <= 15728640),
  alt_text text not null default '',
  caption text not null default '',
  is_detail boolean not null default false,
  visibility public.media_visibility not null default 'public',
  sort_order int not null default 0,
  uploaded_by text references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 5. Enquiries (phone REQUIRED, email OPTIONAL)
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  user_id text references public.profiles(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  product_name text check (product_name is null or char_length(product_name) <= 140),
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) between 7 and 16),
  email text check (email is null or char_length(email) <= 160),
  country text not null check (char_length(country) between 2 and 80),
  interest text not null check (char_length(interest) between 2 and 120),
  preferred_size text check (preferred_size is null or preferred_size in ('Small', 'Medium', 'Large')),
  message text not null check (char_length(message) between 10 and 3000),
  status public.enquiry_status not null default 'new',
  admin_notes text not null default '',
  source text not null default 'web' check (source in ('web', 'mobile', 'whatsapp')),
  email_delivery_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Newsletter Subscribers (server writes via Cloudflare Workers only)
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  region text not null default 'Not specified',
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 7. Saved Favourites
create table public.saved_items (
  user_id text not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 8. Device Push Tokens (FCM)
create table public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  fcm_token text not null unique,
  platform text not null check (platform in ('android', 'ios', 'web')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 9. Immutable Admin Audit Logs (server writes via service_role only)
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id text references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
