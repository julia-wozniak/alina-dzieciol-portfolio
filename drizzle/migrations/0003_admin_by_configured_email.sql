drop trigger if exists on_auth_user_created_admin on auth.users;
drop function if exists public.handle_first_admin();

create table public.app_config (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
revoke all on public.app_config from public, anon, authenticated;
grant all on public.app_config to service_role;
alter table public.app_config enable row level security;

insert into public.app_config (key, value) values ('admin_email', ''), ('notify_email', '')
on conflict (key) do nothing;

create function public.handle_admin_email() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  _admin text;
begin
  select value into _admin from public.app_config where key = 'admin_email';
  if coalesce(_admin, '') <> '' and lower(new.email) = lower(_admin) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.handle_admin_email() from public, anon, authenticated;

create trigger on_auth_user_created_admin_email
after insert on auth.users
for each row execute function public.handle_admin_email();

create function public.sync_admin_role() returns void
language plpgsql security definer set search_path = public as $$
declare
  _admin text;
begin
  select value into _admin from public.app_config where key = 'admin_email';
  if coalesce(_admin, '') = '' then
    return;
  end if;
  insert into public.user_roles (user_id, role)
  select u.id, 'admin'::public.app_role from auth.users u where lower(u.email) = lower(_admin)
  on conflict do nothing;
end $$;
revoke execute on function public.sync_admin_role() from public, anon, authenticated;
grant execute on function public.sync_admin_role() to service_role;