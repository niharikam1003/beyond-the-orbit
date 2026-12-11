-- Portfolio records are publicly readable. Only users explicitly listed in
-- portfolio_admins can write them. Insert the authenticated admin UUID after
-- creating your account in Supabase Auth.
create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_content (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;
alter table public.portfolio_content enable row level security;

revoke all on public.portfolio_admins from anon, authenticated;
grant select on public.portfolio_admins to authenticated;
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;

drop policy if exists "Admins can read admin registry" on public.portfolio_admins;
create policy "Admins can read admin registry" on public.portfolio_admins
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Portfolio is public to read" on public.portfolio_content;
create policy "Portfolio is public to read" on public.portfolio_content
  for select to anon, authenticated using (true);

drop policy if exists "Listed admins can insert portfolio" on public.portfolio_content;
create policy "Listed admins can insert portfolio" on public.portfolio_content
  for insert to authenticated with check (
    exists (select 1 from public.portfolio_admins a where a.user_id = (select auth.uid()))
  );

drop policy if exists "Listed admins can update portfolio" on public.portfolio_content;
create policy "Listed admins can update portfolio" on public.portfolio_content
  for update to authenticated using (
    exists (select 1 from public.portfolio_admins a where a.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.portfolio_admins a where a.user_id = (select auth.uid()))
  );
