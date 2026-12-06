-- One-time admin bootstrap.
-- The first admin can claim access from /executive/setup, but only if their
-- email is listed in admin_bootstrap. The allowed email is inserted directly
-- into the database (not in this repo) and the table is unreachable from the API.

create table if not exists public.admin_bootstrap (
  email text primary key
);
alter table public.admin_bootstrap enable row level security;
revoke all on public.admin_bootstrap from anon, authenticated;

-- True while no admin exists yet. Safe to expose: it reveals nothing else.
create or replace function public.admin_setup_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.admins);
$$;

-- Makes the calling user the first admin. Succeeds only when there are no
-- admins yet and the caller's email is in admin_bootstrap.
create or replace function public.claim_first_admin()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  mail text;
begin
  if uid is null then
    return false;
  end if;
  if exists (select 1 from public.admins) then
    return false;
  end if;
  select lower(email) into mail from auth.users where id = uid;
  if mail is null or not exists (
    select 1 from public.admin_bootstrap where lower(email) = mail
  ) then
    return false;
  end if;
  insert into public.admins (user_id) values (uid) on conflict do nothing;
  return true;
end;
$$;

revoke all on function public.admin_setup_open() from public;
revoke all on function public.claim_first_admin() from public;
grant execute on function public.admin_setup_open() to anon, authenticated;
grant execute on function public.claim_first_admin() to authenticated;
