// Rebuilds the site's content exactly as the CMS would hold it:
// the 2026-12-13 snapshot of the live database, plus Alina's December SQL run verbatim.
// Output: data/content.json. Nothing is retyped by hand.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const snap = JSON.parse(readFileSync(new URL('../live-content-2026-12-13.json', import.meta.url), 'utf8'));
const decSql = readFileSync(new URL('../content-dec-2026.sql', import.meta.url), 'utf8');
const decSqlB = readFileSync(new URL('../content-dec-2026-b.sql', import.meta.url), 'utf8');

const db = new PGlite();

await db.exec(`
CREATE TABLE site_settings (id int primary key, bio_pl text, bio_en text, bio_image_url text, contact_email text,
  facebook text, hero_image_url text, hero_text_pl text, hero_text_en text, instagram text, intro_pl text, intro_en text,
  seo_description_pl text, seo_description_en text, soundcloud text, spotify text, teaching_pl text, teaching_en text,
  youtube text, updated_at timestamptz);
CREATE TABLE works (id uuid primary key default gen_random_uuid(), slug text unique, title text, year int, year_label text,
  kind text, sort int default 0, featured boolean default false, published boolean default true, catalog_only boolean not null default false,
  forces_pl text, forces_en text, description_pl text, description_en text, extra_pl text, extra_en text,
  premiere_pl text, premiere_en text, performers text, duration text, image_url text, audio_url text, score_url text, video_url text,
  created_at timestamptz default now(), updated_at timestamptz default now());
CREATE TABLE recordings (id uuid primary key default gen_random_uuid(), title text, kind text, embed_url text, file_url text,
  work_id uuid, sort int default 0, featured boolean default false, published boolean default true, performers text,
  description_pl text, description_en text, created_at timestamptz default now(), updated_at timestamptz default now());
CREATE TABLE events (id uuid primary key default gen_random_uuid(), event_date date, event_time text, archived boolean default false,
  published boolean default true, city text, country text, venue text, link text, poster_url text, role_pl text, role_en text,
  title_pl text, title_en text, description_pl text, description_en text, created_at timestamptz default now(), updated_at timestamptz default now());
CREATE TABLE awards (id uuid primary key default gen_random_uuid(), year int, sort int default 0, highlight boolean default false,
  published boolean default true, title_pl text, title_en text, description_pl text, description_en text,
  created_at timestamptz default now(), updated_at timestamptz default now());
CREATE TABLE reviews (id uuid primary key default gen_random_uuid(), quote_pl text not null, quote_en text, author text,
  source text not null, title text, published_on date, url text, work_id uuid references works(id) on delete set null,
  published boolean not null default true, sort int not null default 0, created_at timestamptz default now(), updated_at timestamptz default now());
CREATE TABLE theatre (id uuid primary key default gen_random_uuid(), year int, title text not null, director text,
  description_pl text, description_en text, role_pl text, role_en text, poster_url text, audio_url text, audio2_url text, link text,
  published boolean not null default true, sort int not null default 0, created_at timestamptz default now(), updated_at timestamptz default now());
`);

async function load(table, rows) {
  for (const r of rows) {
    const cols = Object.keys(r);
    await db.query(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map((_, i) => '$' + (i + 1)).join(',')})`, cols.map((c) => r[c]));
  }
}
await load('site_settings', snap.site_settings);
await load('works', snap.works);
await load('recordings', snap.recordings);
await load('events', snap.events);
await load('awards', snap.awards);

await db.exec(decSql);
await db.exec(decSqlB);

const q = async (sql) => (await db.query(sql)).rows;
const out = {
  generated_from: ['live-content-2026-12-13.json', 'content-dec-2026.sql', 'content-dec-2026-b.sql'],
  settings: (await q('select * from site_settings'))[0],
  works: await q('select * from works where published order by featured desc, sort, year desc, title'),
  recordings: await q(`select r.*, w.slug as work_slug from recordings r left join works w on w.id = r.work_id where r.published order by r.sort, r.title`),
  events: await q(`select *, to_char(event_date, 'YYYY-MM-DD') as date from events where published order by event_date, event_time nulls first`),
  awards: await q('select * from awards where published order by year desc, highlight desc, sort'),
  reviews: await q(`select v.*, to_char(published_on, 'YYYY-MM-DD') as date, w.slug as work_slug, w.title as work_title from reviews v left join works w on w.id = v.work_id where v.published order by v.sort`),
  theatre: await q('select * from theatre where published order by year desc, sort desc'),
  gallery: snap.gallery,
};
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../data/content.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(Object.fromEntries(Object.entries(out).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length])));
