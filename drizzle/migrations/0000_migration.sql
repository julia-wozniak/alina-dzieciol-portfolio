create type public.app_role as enum ('admin');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

-- first registered user becomes admin
create or replace function public.handle_first_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.handle_first_admin();

create or replace function public.touch() returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;

create table public.works (
  id uuid primary key default gen_random_uuid(), slug text unique not null,
  title text not null, year int, kind text not null default 'kameralny',
  forces_pl text not null default '', forces_en text not null default '',
  duration text, description_pl text not null default '', description_en text not null default '',
  premiere_pl text not null default '', premiere_en text not null default '', performers text not null default '',
  audio_url text, video_url text, image_url text, score_url text,
  extra_pl text not null default '', extra_en text not null default '',
  featured boolean not null default false, published boolean not null default true, sort int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.awards (
  id uuid primary key default gen_random_uuid(), year int not null,
  title_pl text not null, title_en text not null default '', description_pl text not null default '', description_en text not null default '',
  highlight boolean not null default false, published boolean not null default true, sort int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.events (
  id uuid primary key default gen_random_uuid(), title_pl text not null, title_en text not null default '',
  event_date date not null, venue text not null default '', city text not null default '', country text not null default '',
  description_pl text not null default '', description_en text not null default '', role_pl text not null default '', role_en text not null default '',
  link text, poster_url text, archived boolean not null default false, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.recordings (
  id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('audio','video')),
  title text not null, performers text not null default '', description_pl text not null default '', description_en text not null default '',
  embed_url text, file_url text, work_id uuid references public.works(id) on delete set null,
  featured boolean not null default false, published boolean not null default true, sort int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.gallery (
  id uuid primary key default gen_random_uuid(), image_url text not null, caption_pl text not null default '', caption_en text not null default '',
  credit text not null default '', category text not null default 'portret', published boolean not null default true, sort int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.documents (
  id uuid primary key default gen_random_uuid(), title_pl text not null, title_en text not null default '', file_url text not null,
  published boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  contact_email text, instagram text, youtube text, spotify text, soundcloud text, facebook text,
  hero_image_url text, bio_image_url text,
  hero_text_pl text not null default '', hero_text_en text not null default '',
  intro_pl text not null default '', intro_en text not null default '',
  bio_pl text not null default '', bio_en text not null default '',
  seo_description_pl text not null default '', seo_description_en text not null default '',
  updated_at timestamptz not null default now());
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 255), message text not null check (char_length(message) between 1 and 5000),
  read boolean not null default false, created_at timestamptz not null default now());

do $$ declare t text; begin
  foreach t in array array['works','awards','events','recordings','gallery','documents'] loop
    execute format('grant select on public.%I to anon, authenticated; grant insert, update, delete on public.%I to authenticated; grant all on public.%I to service_role;', t,t,t);
    execute format('alter table public.%I enable row level security;', t);
    execute format('create policy "public reads published" on public.%I for select to anon, authenticated using (published or public.has_role(auth.uid(), ''admin''));', t);
    execute format('create policy "admin writes" on public.%I for all to authenticated using (public.has_role(auth.uid(), ''admin'')) with check (public.has_role(auth.uid(), ''admin''));', t);
    execute format('create trigger touch_%I before update on public.%I for each row execute function public.touch();', t, t);
  end loop; end $$;

grant select on public.site_settings to anon, authenticated; grant update, insert on public.site_settings to authenticated; grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin updates settings" on public.site_settings for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger touch_settings before update on public.site_settings for each row execute function public.touch();

grant insert on public.contact_messages to anon, authenticated; grant select, update, delete on public.contact_messages to authenticated; grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "anyone sends" on public.contact_messages for insert to anon, authenticated with check (read = false);
create policy "admin reads" on public.contact_messages for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin manages" on public.contact_messages for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin deletes" on public.contact_messages for delete to authenticated using (public.has_role(auth.uid(),'admin'));

-- storage policies for bucket 'media' (bucket created separately)
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));

-- seed
insert into public.site_settings (id, youtube, hero_image_url, bio_image_url, hero_text_pl, hero_text_en, intro_pl, intro_en, bio_pl, bio_en, seo_description_pl, seo_description_en) values (1,
 'https://www.youtube.com/@alinadziecio3205',
 '/__l5e/assets-v1/d0d4c7d3-a024-401a-bd54-f31caa81d0ba/alina_portrait.jpg',
 '/__l5e/assets-v1/92861c40-7e4e-4997-8cf9-89eef844602d/alina_stage.jpg',
 'Muzyka współczesna na styku mechanicznej struktury dźwięku i emocjonalności.',
 'Contemporary music at the meeting point of mechanical sound structures and emotion.',
 'Jej twórczość łączy oschłe, mechaniczne struktury dźwiękowe z emocjonalnymi warstwami muzycznymi, eksperymentalne techniki instrumentalne z inspiracjami literaturą psychologiczną, a instrumenty akustyczne z elektroniką.',
 'Her music brings together dry, mechanical sound structures and emotional musical layers, experimental instrumental techniques and inspirations drawn from psychological literature, acoustic instruments and electronics.',
 E'Alina Dzięcioł jest kompozytorką i akordeonistką.\n\nUkończyła studia licencjackie na kierunku akordeon w klasie prof. Klaudiusza Barana i prof. Rafała Grząki na Uniwersytecie Muzycznym Fryderyka Chopina w Warszawie. Aktualnie kończy studia kompozytorskie w klasie prof. Agaty Zubel na Akademii Muzycznej im. Karola Lipińskiego we Wrocławiu.\n\nJej twórczość zdobyła uznanie na konkursach kompozytorskich w Polsce i za granicą. Zdobyła m.in. Nagrodę Główną w 9. Międzynarodowym Konkursie dla Młodych Kompozytorów im. Krzysztofa Pendereckiego (2026), I i III nagrodę w Ogólnopolskim Konkursie Kompozytorskim im. Józefa Świdra (2025), wyróżnienie honorowe w The Matan Givol International Composition Competition w Tel Awiwie (2022) oraz II nagrodę (I nagrody nie przyznano) w Konkursie Kompozytorskim im. Tadeusza Bairda (2020).\n\nJest dwukrotną stypendystką Programu „Młoda Polska” Ministra Kultury i Dziedzictwa Narodowego za osiągnięcia artystyczne.\n\nJej utwory były wykonywane na festiwalach i wydarzeniach muzycznych w Polsce, Hiszpanii, Portugalii, Niemczech, Szwajcarii i Francji.',
 E'Alina Dzięcioł is a composer and accordionist.\n\nShe completed her bachelor''s degree in accordion in the class of Prof. Klaudiusz Baran and Prof. Rafał Grząka at the Fryderyk Chopin University of Music in Warsaw. She is currently completing her composition studies in the class of Prof. Agata Zubel at the Karol Lipiński Academy of Music in Wrocław.\n\nHer work has been recognised at composition competitions in Poland and abroad. Her awards include the Grand Prize at the 9th Krzysztof Penderecki International Competition for Young Composers (2026), First and Third Prizes at the Józef Świder National Composition Competition (2025), an Honourable Mention at The Matan Givol International Composition Competition in Tel Aviv (2022), and Second Prize (no First Prize awarded) at the Tadeusz Baird Composition Competition (2020).\n\nShe is a two-time recipient of the „Młoda Polska” scholarship of the Polish Minister of Culture and National Heritage for artistic achievement.\n\nHer works have been performed at festivals and music events in Poland, Spain, Portugal, Germany, Switzerland and France.',
 'Alina Dzięcioł — kompozytorka i akordeonistka. Współczesna muzyka klasyczna, akordeon i elektronika.',
 'Alina Dzięcioł — composer and accordionist. Contemporary classical music, accordion and electronics.');

insert into public.awards (year, title_pl, title_en, description_pl, description_en, highlight, sort) values
 (2026,'Nagroda Główna','Grand Prize','9. Międzynarodowy Konkurs dla Młodych Kompozytorów im. Krzysztofa Pendereckiego','9th Krzysztof Penderecki International Competition for Young Composers',true,1),
 (2025,'I i III nagroda','First and Third Prize','Ogólnopolski Konkurs Kompozytorski im. Józefa Świdra','Józef Świder National Composition Competition',true,2),
 (2022,'Wyróżnienie honorowe','Honourable Mention','The Matan Givol International Composition Competition, Tel Awiw','The Matan Givol International Composition Competition, Tel Aviv',true,3),
 (2020,'II nagroda (I nagrody nie przyznano)','Second Prize (no First Prize awarded)','Konkurs Kompozytorski im. Tadeusza Bairda','Tadeusz Baird Composition Competition',true,4),
 (2026,'Stypendium „Młoda Polska” (dwukrotnie)','„Młoda Polska” scholarship (twice)','Program Ministra Kultury i Dziedzictwa Narodowego za osiągnięcia artystyczne','Programme of the Minister of Culture and National Heritage for artistic achievement',false,5);

insert into public.works (slug,title,year,kind,forces_pl,forces_en,description_pl,description_en,premiere_pl,premiere_en,featured,sort) values
 ('pitch-machine','Pitch machine',2026,'kameralny','dwa akordeony, obój, klarnet, fagot','two accordions, oboe, clarinet, bassoon','Utwór nagrodzony Nagrodą Główną 9. Międzynarodowego Konkursu dla Młodych Kompozytorów im. Krzysztofa Pendereckiego.','Awarded the Grand Prize at the 9th Krzysztof Penderecki International Competition for Young Composers.','38. Krakowski Międzynarodowy Festiwal Kompozytorów, 2026','38th Kraków International Composers Festival, 2026',true,1),
 ('life-simulation-sewing-machine','Life Simulation Sewing Machine',2025,'elektroniczny','elektronika','electronics','Kompozycja wykorzystująca mechaniczne struktury brzmieniowe, kontrastujące faktury i mikromotywy interwałowe.','A piece built on mechanical sound structures, contrasting textures and intervallic micro-motifs.','','',true,2),
 ('sklejka','Sklejka',2025,'elektroniczny','elektronika','electronics','Kompozycja oparta na zestawieniu różnych pomysłów barwowych i narracyjnych, z wykorzystaniem kontrastowych cięć formalnych.','A piece juxtaposing different timbral and narrative ideas through contrasting formal cuts.','','',false,3),
 ('loops','Loops',2025,'kameralny','dwa akordeony','two accordions','I nagroda w Ogólnopolskim Konkursie Kompozytorskim im. Józefa Świdra.','First Prize at the Józef Świder National Composition Competition.','Festiwal „Na drodze do nowej harmonii”, 2025','„Na drodze do nowej harmonii” festival, 2025',false,4),
 ('zeitstorung','Zeitstörung',2025,'kameralny','dwa akordeony','two accordions','III nagroda w Ogólnopolskim Konkursie Kompozytorskim im. Józefa Świdra.','Third Prize at the Józef Świder National Composition Competition.','Festiwal „Na drodze do nowej harmonii”, 2025','„Na drodze do nowej harmonii” festival, 2025',false,5),
 ('rdza','Rdza',null,'solowy','akordeon w stroju mikrotonowym','microtonally tuned accordion','Utwór zaprezentowany w audycji „Nowa Polska” Polskiego Radia w styczniu 2026 roku.','Presented on Polish Radio''s „Nowa Polska” programme in January 2026.','','',true,6),
 ('change','Change',null,'kameralny','wibrafon i marimba','vibraphone and marimba','','','','',false,7),
 ('koncentrat-elektrycznego-myslenia','Koncentrat elektrycznego myślenia',null,'wokalny','chór i elektronika','choir and electronics','','','','',false,8),
 ('against','Against',2020,'elektroakustyczny','akordeon, altówka elektryczna, perkusja, komputer','accordion, electric viola, percussion, computer','III nagroda w XI Konkursie Kompozytorskim im. Zygmunta Mycielskiego.','Third Prize at the 11th Zygmunt Mycielski Composition Competition.','Koncert towarzyszący Warszawskiej Jesieni, 20 września 2020','Warsaw Autumn associated concert, 20 September 2020',false,9),
 ('trio','Trio',2019,'kameralny','klarnet, wiolonczela, fortepian','clarinet, cello, piano','Wybrane do finałowej edycji programu „Muzyka Naszych Czasów”. Wydane przez PWM.','Selected for the final edition of the „Muzyka Naszych Czasów” programme. Published by PWM.','','',false,10);
update public.works set performers='Magdalena Myrczik, David Almargo' where slug='change';
update public.works set performers='Zespół wokalny pod kierunkiem Karola Knapińskiego' where slug='koncentrat-elektrycznego-myslenia';
update public.works set performers='KOMPOPOLEX' where slug='against';

insert into public.gallery (image_url, caption_pl, caption_en, credit, category, sort) values
 ('/__l5e/assets-v1/d0d4c7d3-a024-401a-bd54-f31caa81d0ba/alina_portrait.jpg','Portret','Portrait','Natalia Cichoń','portret',1),
 ('/__l5e/assets-v1/16700a7e-d232-4e27-aa92-1928dffdeaf8/concert.webp','Koncert Canti Spazializzati','Canti Spazializzati concert','Wojciech Chrubasik','koncert',2),
 ('/__l5e/assets-v1/92861c40-7e4e-4997-8cf9-89eef844602d/alina_stage.jpg','Alina Dzięcioł','Alina Dzięcioł','','portret',3);