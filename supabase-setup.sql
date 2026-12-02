-- Run this in the Supabase SQL Editor to create a public, shared POI table.
create table if not exists public.pois (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Unnamed POI',
  color text not null default 'lightgray',
  shape text not null default 'square' check (shape in ('circle', 'square')),
  x double precision not null check (x >= 0 and x <= 100000),
  y double precision not null check (y >= 0 and y <= 100000),
  created_at timestamptz not null default now()
);

alter table public.pois
  add column if not exists name text not null default 'Unnamed POI';

alter table public.pois
  add column if not exists color text not null default 'lightgray';

alter table public.pois
  add column if not exists shape text not null default 'square'
    check (shape in ('circle', 'square'));

alter table public.pois enable row level security;
revoke all on table public.pois from anon, authenticated;
grant select, insert, update, delete on table public.pois to anon;

drop policy if exists "Anyone can view POIs" on public.pois;
create policy "Anyone can view POIs"
  on public.pois for select to anon
  using (true);

drop policy if exists "Anyone can add POIs" on public.pois;
create policy "Anyone can add POIs"
  on public.pois for insert to anon
  with check (true);

drop policy if exists "Anyone can remove POIs" on public.pois;
create policy "Anyone can remove POIs"
  on public.pois for delete to anon
  using (true);

drop policy if exists "Anyone can rename POIs" on public.pois;
create policy "Anyone can rename POIs"
  on public.pois for update to anon
  using (true)
  with check (true);
