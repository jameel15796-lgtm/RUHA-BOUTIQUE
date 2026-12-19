-- RUHA BOUTIQUE — Indexes, Updated-At Triggers & Supabase Auth Profile Sync

create index if not exists idx_products_collection_pub
  on public.products (collection_id, is_published, is_featured);
create index if not exists idx_product_media_product_sort
  on public.product_media (product_id, sort_order);
create index if not exists idx_enquiries_status_created
  on public.enquiries (status, created_at desc);
create index if not exists idx_enquiries_user
  on public.enquiries (user_id) where user_id is not null;
create index if not exists idx_device_tokens_user
  on public.device_tokens (user_id);
create index if not exists idx_audit_logs_created
  on public.audit_logs (created_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger trg_products_updated before update on public.products
  for each row execute function public.touch_updated_at();
create trigger trg_enquiries_updated before update on public.enquiries
  for each row execute function public.touch_updated_at();

-- Automatic profile provisioning when using Supabase Auth (Option A).
-- Always assigns role = 'user' (admin promotion must be performed manually via SQL or service_role).
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id::text,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
