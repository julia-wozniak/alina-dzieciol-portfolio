alter table public.events
  add column event_time text not null default '',
  add column ticket_url text;

update public.events
set event_time = lpad(substring(venue from '(\d{1,2}:\d{2})\s*$'), 5, '0'),
    venue = btrim(regexp_replace(venue, '\s*·\s*\d{1,2}:\d{2}\s*$', ''))
where venue ~ '\s·\s*\d{1,2}:\d{2}\s*$' and event_time = '';