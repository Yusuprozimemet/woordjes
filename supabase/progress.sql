-- The table that holds the copy of the progress, and its rules (specs/day-10-the-login-and-the-copy.md,
-- "The table"). The maintainer runs it once, in the SQL editor of the Supabase project. One row for each
-- account, which only that account can read and write; without a login there is no access at all.
create table public.progress (
  account uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  rev integer not null check (rev > 0),
  copy jsonb not null
);
alter table public.progress enable row level security;
revoke all on table public.progress from anon, authenticated;
grant select, insert, update on table public.progress to authenticated;
create policy "Each account has its own row" on public.progress
  for all to authenticated
  using ((select auth.uid()) = account)
  with check ((select auth.uid()) = account);
