-- Initial schema for Dev_Deck user profiles (single source of truth for CV and public portfolio)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  is_public boolean not null default false,
  template_id text not null default 'clean-ats' check (template_id in ('clean-ats', 'modern-tech')),
  full_name text,
  headline text,
  summary text,
  email text,
  phone text,
  location text,
  github_url text,
  linkedin_url text,
  avatar_url text,
  skills text[] not null default '{}'::text[],
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.handle_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_profiles_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "Owners can select their own profile" on public.profiles;
create policy "Owners can select their own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Owners can insert their own profile" on public.profiles;
create policy "Owners can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Owners can update their own profile" on public.profiles;
create policy "Owners can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Public can select published profiles" on public.profiles;
create policy "Public can select published profiles"
  on public.profiles
  for select
  to anon, authenticated
  using (is_public = true);
