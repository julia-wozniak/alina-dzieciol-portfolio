CREATE OR REPLACE FUNCTION public.events_blank_time()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $fn$ begin new.event_time = coalesce(new.event_time, ''); return new; end $fn$;

CREATE TRIGGER events_blank_time BEFORE INSERT OR UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.events_blank_time();