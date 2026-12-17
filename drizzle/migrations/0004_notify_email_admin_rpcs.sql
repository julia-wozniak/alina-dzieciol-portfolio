create function public.get_notify_email() returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return coalesce((select value from public.app_config where key = 'notify_email'), '');
end $$;

create function public.set_notify_email(_email text) returns void
language plpgsql security definer set search_path = public as $$
declare
  _v text := btrim(coalesce(_email, ''));
begin
  if not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if _v <> '' and (length(_v) > 255 or _v !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  insert into public.app_config (key, value, updated_at) values ('notify_email', _v, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end $$;

revoke execute on function public.get_notify_email() from public, anon;
revoke execute on function public.set_notify_email(text) from public, anon;
grant execute on function public.get_notify_email() to authenticated, service_role;
grant execute on function public.set_notify_email(text) to authenticated, service_role;