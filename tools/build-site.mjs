// Static site generator for the Alina Dzięcioł portfolio (PL at /, EN at /en/).
// Reads data/content.json (built by build-data.mjs) and writes site/**/index.html.
// All copy that is not in the data lives in the STR table below.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site');
const D = JSON.parse(readFileSync(join(ROOT, 'data/content.json'), 'utf8'));
const TODAY = process.env.SITE_TODAY || new Date().toISOString().slice(0, 10);
const EMAIL = 'dzieciol.alina@gmail.com';
// Web3Forms access key for the contact form (public by design: it only lets the form send to Alina's inbox).
// Empty until the key is created at web3forms.com; the form then tells visitors to use the email instead.
const FORM_KEY = process.env.WEB3FORMS_KEY || '4b6a4244-5c4d-456a-945e-f4fe02cff122';
// Photo credits, in the form each photographer asked for.
const CREDIT = {
  hero: 'Natalia Cichoń',          // alina_portrait.jpg, credit as stored in the CMS gallery
  railing: 'Kuba Celej/IAM',       // "Alina Dzięcioł.jpg", Alina's email of 2026-12-17
  electronics: 'Max Pflegel / WDL', // WDL-SIL24-D6-MPflegel-47.jpg, Silesius 2024, Piotr Pflegel's email of 2026-12-17
  concert: 'Wojciech Chrubasik',
};
const credit = (lang, who, cls = '') => `<p class="credit${cls ? ' ' + cls : ''}">${esc(STR[lang].photo)} ${esc(who)}</p>`;
// The address never appears as plain text in the HTML: site.js decodes it (reversed, base64) on request.
const MAIL_ENC = Buffer.from([...EMAIL].reverse().join('')).toString('base64');

// ------------------------------------------------------------------ strings
const STR = {
  pl: {
    htmlLang: 'pl', other: 'en', otherLabel: 'EN', selfLabel: 'PL',
    nav: { about: 'O artystce', works: 'Utwory', events: 'Wydarzenia', contact: 'Kontakt' },
    cta: 'Napisz do mnie',
    contactTitle: 'Kontakt', contactLead: 'Odpowiadam na zaproszenia festiwalowe, zamówienia kompozytorskie i propozycje współpracy z wykonawcami.',
    form: { name: 'Imię i nazwisko', email: 'Adres e-mail', topic: 'Temat', topics: ['Zaproszenie na festiwal', 'Zamówienie kompozytorskie', 'Współpraca wykonawcza', 'Lekcje', 'Inne'], message: 'Wiadomość', send: 'Wyślij wiadomość', sending: 'Wysyłanie…', ok: 'Dziękuję, wiadomość została wysłana. Odpowiem najszybciej, jak to możliwe.', fail: 'Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.', off: 'Formularz chwilowo nie działa. Spróbuj ponownie później.', subject: 'Wiadomość ze strony' },
    direct: 'Wolisz napisać ze swojej skrzynki?',
    mailLabel: 'E-mail', reveal: 'Pokaż adres e-mail', copy: 'Kopiuj adres', copied: 'Skopiowano', gmail: 'Napisz w Gmailu', mailApp: 'Otwórz program pocztowy', elsewhere: 'Obserwuj też',
    role1: 'Kompozytorka', role2: 'Muzyka współczesna i elektronika',
    soundOn: 'Włącz dźwięk', soundOff: 'Wyłącz dźwięk', soundHint: 'Fragment muzyki Aliny Dzięcioł', soundNext: 'Nowy utwór – wkrótce', soundCta: 'Zobacz, co nadchodzi', spotify: 'Posłuchaj na Spotify',
    toCatalogue: 'Katalog utworów', toAbout: 'O artystce',
    intro: 'Wprowadzenie', railTop: 'Początek',
    peakTitle: 'Notacja, instrumenty akustyczne i elektronika',
    peakCaption: 'Partytura gra: nuty zapalają się pod głowicą odtwarzania, a na końcu przechodzą w przebieg fali dźwiękowej.',
    works: 'Wybrane kompozycje', allWorks: 'Pełny katalog utworów', recording: 'nagranie',
    awards: 'Najważniejsze osiągnięcia', more: 'Pozostałe wyróżnienia i stypendia', allAwards: 'Wszystkie nagrody i stypendia', awardsAll: 'Nagrody i stypendia', prevWork: 'Poprzedni utwór', nextWork: 'Następny utwór', theatreLink: 'Teatr i performans',
    press: 'Recenzje', readReview: 'Czytaj recenzję',
    recordings: 'Wybrane nagrania', recLead: 'Wykonania utworów Aliny Dzięcioł nagrane podczas koncertów i festiwali.',
    play: 'Odtwórz', radio: 'Audycja radiowa', listen: 'Posłuchaj audycji',
    theatre: 'Teatr i performans', director: 'reżyseria',
    events: 'Wydarzenia', upcoming: 'Najbliższe', upcomingHome: 'Najbliższe wydarzenia', past: 'Archiwum', allEvents: 'Wszystkie wydarzenia', eventPage: 'Strona wydarzenia',
    codaTitle: 'Zaproszenia na festiwale, zamówienia kompozytorskie i współpraca wykonawcza.',
    selected: 'Wybrane kompozycje', catalogue: 'Pełny katalog',
    catalogueLead: 'Wszystkie utwory, od najnowszych. Tytuły z opisem prowadzą do osobnych stron.',
    all: 'Wszystkie', filterKind: 'Rodzaj utworu',
    worksLead: 'Wszystkie utwory od najnowszych. Wyróżnione tytuły mają własną stronę z opisem, a oznaczone ▸ także nagranie.',
    startHere: 'Posłuchaj na początek', search: 'Szukaj tytułu lub obsady', withRec: 'Z nagraniem',
    shown: 'Pokazano {n} z {total}', noMatch: 'Żaden utwór nie pasuje do tych filtrów.', clear: 'Wyczyść filtry',
    kindsPlural: { kameralny: 'Kameralne', solowy: 'Solowe', wokalny: 'Wokalne', elektroniczny: 'Elektroniczne', elektroakustyczny: 'Elektroakustyczne', orkiestrowy: 'Orkiestrowe' },
    moreRecs: 'Inne nagrania',
    duration: 'Czas trwania', premiere: 'Prawykonanie', performers: 'Wykonawcy', back: 'Wszystkie utwory',
    aboutTitle: 'O artystce', teaching: 'Nauczanie', teachingCta: 'Zapytaj o lekcje', photo: 'fot.',
    portraitAlt: 'Alina Dzięcioł', electronicsAlt: 'Alina Dzięcioł przy elektronice na żywo', concertAlt: 'Koncert Canti Spazializzati',
    follow: 'Profile', skip: 'Przejdź do treści', menu: 'Menu', close: 'Zamknij',
    indexLabel: 'Spis części strony',
    months: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
    kinds: { kameralny: 'kameralny', solowy: 'solowy', wokalny: 'wokalny', elektroniczny: 'elektroniczny', elektroakustyczny: 'elektroakustyczny', orkiestrowy: 'orkiestrowy' },
    metaTitle: 'Alina Dzięcioł, kompozytorka',
    metaDesc: 'Alina Dzięcioł, kompozytorka. Muzyka współczesna, kameralna i elektroniczna.',
    aboutDesc: 'Biogram, nagrody i stypendia Aliny Dzięcioł, kompozytorki muzyki współczesnej i elektronicznej.',
    worksDesc: 'Katalog utworów Aliny Dzięcioł: muzyka kameralna, elektroakustyczna, elektroniczna i wokalna, z nagraniami.',
    eventsDesc: 'Koncerty, spektakle i prawykonania z muzyką Aliny Dzięcioł: najbliższe wydarzenia i archiwum.',
    copyright: 'Alina Dzięcioł',
  },
  en: {
    htmlLang: 'en', other: 'pl', otherLabel: 'PL', selfLabel: 'EN',
    nav: { about: 'About', works: 'Works', events: 'Events', contact: 'Contact' },
    cta: 'Get in touch',
    contactTitle: 'Contact', contactLead: 'I welcome festival invitations, commissions and proposals for collaboration with performers.',
    form: { name: 'Name', email: 'Email', topic: 'Subject', topics: ['Festival invitation', 'Commission', 'Collaboration with performers', 'Lessons', 'Other'], message: 'Message', send: 'Send message', sending: 'Sending…', ok: 'Thank you, your message has been sent. I will reply as soon as I can.', fail: 'The message could not be sent. Please try again shortly.', off: 'The form is temporarily unavailable. Please try again later.', subject: 'Message from the website' },
    direct: 'Prefer to write from your own inbox?',
    mailLabel: 'Email', reveal: 'Show email address', copy: 'Copy address', copied: 'Copied', gmail: 'Write in Gmail', mailApp: 'Open mail app', elsewhere: 'Follow',
    role1: 'Composer', role2: 'Contemporary music and electronics',
    soundOn: 'Sound on', soundOff: 'Sound off', soundHint: 'An excerpt of music by Alina Dzięcioł', soundNext: 'New piece – coming soon', soundCta: 'See what’s coming', spotify: 'Listen on Spotify',
    toCatalogue: 'Catalogue of works', toAbout: 'About Alina',
    intro: 'Introduction', railTop: 'Top',
    peakTitle: 'Notation, acoustic instruments and electronics',
    peakCaption: 'The score plays: notes light up under the playhead and finally turn into an electronic waveform.',
    works: 'Selected works', allWorks: 'Complete catalogue of works', recording: 'recording',
    awards: 'Selected awards', more: 'Further distinctions and scholarships', allAwards: 'All awards and scholarships', awardsAll: 'Awards and scholarships', prevWork: 'Previous work', nextWork: 'Next work', theatreLink: 'Theatre and performance',
    press: 'Press', readReview: 'Read the review',
    recordings: 'Selected recordings', recLead: 'Performances of Alina Dzięcioł’s works, recorded at concerts and festivals.',
    play: 'Play', radio: 'Radio programme', listen: 'Listen to the programme',
    theatre: 'Theatre and performance', director: 'director',
    events: 'Events', upcoming: 'Upcoming', upcomingHome: 'Upcoming events', past: 'Archive', allEvents: 'All events', eventPage: 'Event page',
    codaTitle: 'Festival invitations, commissions and collaborations with performers.',
    selected: 'Selected works', catalogue: 'Complete catalogue',
    catalogueLead: 'Every work, newest first. Titles with a description open their own page.',
    all: 'All', filterKind: 'Type of work',
    worksLead: 'Every work, newest first. Highlighted titles have their own page; those marked ▸ include a recording.',
    startHere: 'Start here', search: 'Search title or instrumentation', withRec: 'With recording',
    shown: 'Showing {n} of {total}', noMatch: 'No work matches these filters.', clear: 'Clear filters',
    kindsPlural: { kameralny: 'Chamber', solowy: 'Solo', wokalny: 'Vocal', elektroniczny: 'Electronic', elektroakustyczny: 'Electroacoustic', orkiestrowy: 'Orchestral' },
    moreRecs: 'Other recordings',
    duration: 'Duration', premiere: 'Premiere', performers: 'Performers', back: 'All works',
    aboutTitle: 'About', teaching: 'Teaching', teachingCta: 'Ask about lessons', photo: 'Photo:',
    portraitAlt: 'Alina Dzięcioł', electronicsAlt: 'Alina Dzięcioł performing live electronics', concertAlt: 'Canti Spazializzati concert',
    follow: 'Profiles', skip: 'Skip to content', menu: 'Menu', close: 'Close',
    indexLabel: 'Page sections',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    kinds: { kameralny: 'chamber', solowy: 'solo', wokalny: 'vocal', elektroniczny: 'electronic', elektroakustyczny: 'electroacoustic', orkiestrowy: 'orchestral' },
    metaTitle: 'Alina Dzięcioł, composer',
    metaDesc: 'Alina Dzięcioł, composer. Contemporary chamber and electronic music.',
    aboutDesc: 'Biography, awards and scholarships of Alina Dzięcioł, composer of contemporary and electronic music.',
    worksDesc: 'Catalogue of works by Alina Dzięcioł: chamber, electroacoustic, electronic and vocal music, with recordings.',
    eventsDesc: 'Concerts, theatre and premieres with music by Alina Dzięcioł: upcoming events and archive.',
    copyright: 'Alina Dzięcioł',
  },
};

// ------------------------------------------------------------------ helpers
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// House rule: no em dashes in visible text. Stored data keeps them; the page shows a comma.
const clean = (s) => String(s ?? '').replace(/\s*—\s*/g, ', ').trim();
const t = (s) => esc(clean(s));
const L = (row, field, lang) => clean(row[`${field}_${lang}`] || row[`${field}_pl`] || '');
const paras = (s) => clean(s).split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join('\n');
const base = (lang) => (lang === 'pl' ? '/' : '/en/');
const href = (lang, path = '') => base(lang) + path;
const yearOf = (w) => w.year_label || w.year;
// Performer roles are stored bilingual, "(klarnet / clarinet)"; each page shows its own language.
const perf = (s, lang) => String(s ?? '').replace(/\(([^()]*?) \/ ([^()]*?)\)/g, (m, pl, en) => `(${lang === 'pl' ? pl : en})`).replace('zespół / ensemble', lang === 'pl' ? 'zespół' : 'ensemble');
// City names are stored in Polish; the English pages use the English exonyms.
const EN_PLACE = { Bazylea: 'Basel', Kolonia: 'Cologne', Ratyzbona: 'Regensburg', Warszawa: 'Warsaw', 'Narodowa Orkiestra Symfoniczna Polskiego Radia': 'Polish National Radio Symphony Orchestra (NOSPR)' };

function fmtDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  const S = STR[lang];
  return lang === 'pl' ? `${d} ${S.months[m - 1]} ${y}` : `${d} ${S.months[m - 1]} ${y}`;
}
function ytId(url) {
  const m = String(url || '').match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}
// t=338s / t=1h2m3s → seconds, for the iframe's start= parameter.
export function ytStart(url) {
  const m = String(url || '').match(/[?&#]t=([0-9hms]+)/);
  if (!m) return 0;
  const v = m[1];
  if (/^\d+$/.test(v)) return +v;
  const h = +(v.match(/(\d+)h/)?.[1] || 0), mi = +(v.match(/(\d+)m/)?.[1] || 0), s = +(v.match(/(\d+)s/)?.[1] || 0);
  return h * 3600 + mi * 60 + s;
}
function lite(url, title, lang, extraClass = '') {
  const id = ytId(url);
  if (!id) return '';
  const start = ytStart(url);
  return `<div class="lite ${extraClass}" data-yt="${id}" data-start="${start}">
  <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">
  <button type="button" class="lite__play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><span class="vh">${esc(STR[lang].play)}: ${t(title)}</span></button>
</div>`;
}

// The five staff lines, drawn once, reused by hero, index rail and coda.
const staffLines = (w, gap, y0, cls = '') =>
  [0, 1, 2, 3, 4].map((i) => `<line class="${cls}" x1="0" x2="${w}" y1="${y0 + i * gap}" y2="${y0 + i * gap}"/>`).join('');

// ------------------------------------------------------------------ layout
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">`;

function head(lang, title, desc, path, extra = '') {
  const S = STR[lang];
  const other = S.other;
  return `<!doctype html>
<html lang="${S.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#121829">
<link rel="alternate" hreflang="${lang}" href="${href(lang, path)}">
<link rel="alternate" hreflang="${other}" href="${href(other, path)}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='%23121829'/><g stroke='%23C48AA0' stroke-width='1.4'><line x1='5' x2='27' y1='10' y2='10'/><line x1='5' x2='27' y1='13.5' y2='13.5'/><line x1='5' x2='27' y1='17' y2='17'/><line x1='5' x2='27' y1='20.5' y2='20.5'/><line x1='5' x2='27' y1='24' y2='24'/></g><ellipse cx='16' cy='15.2' rx='3.4' ry='2.4' fill='%23EEE9E0' transform='rotate(-20 16 15.2)'/></svg>">
${FONTS}
<link rel="stylesheet" href="/scrollcraft.css">
<link rel="stylesheet" href="/site.css">
${extra}
</head>`;
}

function bar(lang, path, current) {
  const S = STR[lang];
  const link = (key, p) => `<a href="${href(lang, p)}"${current === key ? ' aria-current="page"' : ''}>${esc(S.nav[key])}</a>`;
  return `<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="bar">
  <a class="bar__mark" href="${href(lang)}">Alina Dzięcioł</a>
  <nav class="bar__nav" id="site-nav" aria-label="${lang === 'pl' ? 'Nawigacja główna' : 'Main navigation'}">
    ${link('about', 'about/')}
    ${link('works', 'works/')}
    ${link('events', 'events/')}
    ${link('contact', 'contact/')}
    <span class="bar__lang"><span aria-current="true">${S.selfLabel}</span> <a href="${href(S.other, path)}" hreflang="${S.other}" lang="${S.other}">${S.otherLabel}</a></span>
  </nav>
  <button class="bar__menu" type="button" aria-expanded="false" aria-controls="site-nav">${esc(S.menu)}</button>
</header>`;
}

// On the contact page the profile links already sit in the page body, so the footer drops its links there.
function foot(lang, bare = false) {
  const S = STR[lang];
  const st = D.settings;
  return `<footer class="foot">
  <span>© ${new Date().getFullYear()} ${esc(S.copyright)}</span>
  ${bare ? '' : `<span class="foot__links"><a href="${href(lang, 'contact/')}">${esc(S.nav.contact)}</a>${st.youtube ? `<a href="${esc(st.youtube)}" rel="me">YouTube</a>` : ''}${st.instagram ? `<a href="${esc(st.instagram)}" rel="me">Instagram</a>` : ''}${st.spotify ? `<a href="${esc(st.spotify)}" rel="me">Spotify</a>` : ''}</span>`}
</footer>`;
}

const scripts = `<script src="/scrollcraft.js"></script>
<script src="/site.js" defer></script>`;

// ------------------------------------------------------------------ data views
const works = D.works;
const detailed = works.filter((w) => !w.catalog_only);
const featured = detailed.filter((w) => w.featured).sort((a, b) => a.sort - b.sort);
const recordingsVideo = D.recordings.filter((r) => r.kind === 'video' && ytId(r.embed_url));
const radio = D.recordings.filter((r) => r.kind === 'radio');
const reviewsFor = (slug) => D.reviews.filter((r) => r.work_slug === slug);

// Every YouTube video of a work, once each. The work's own video_url and a recording row often
// point at the same clip; they merge by video id, and the URL that carries a start time wins.
export function videosFor(w, recordings = D.recordings) {
  const urls = [w.video_url, ...recordings.filter((r) => r.work_slug === w.slug && r.kind === 'video').map((r) => r.embed_url)];
  const byId = new Map();
  for (const u of urls) {
    const id = ytId(u);
    if (!id) continue;
    const prev = byId.get(id);
    if (!prev || (!ytStart(prev) && ytStart(u))) byId.set(id, u);
  }
  return [...byId.values()];
}
const hasVideo = (w) => videosFor(w).length > 0;

// A work's videos. With more than one performance, each video is captioned from its recording row
// (performers, then where and when), so visitors can tell the performances apart.
function workVideos(w, lang) {
  const urls = videosFor(w);
  const recFor = (u) => D.recordings.find((r) => r.work_slug === w.slug && ytId(r.embed_url) === ytId(u));
  return urls.map((u) => {
    const r = urls.length > 1 ? recFor(u) : null;
    const cap = r ? [perf(r.performers, lang), L(r, 'description', lang)].filter(Boolean) : [];
    return `<figure class="work__video">${lite(u, w.title, lang, 'lite--wide')}${cap.length ? `<figcaption class="work__vcap">${cap.map((c, i) => i ? `<span class="soft">${t(c)}</span>` : `<span>${t(c)}</span>`).join('')}</figcaption>` : ''}</figure>`;
  }).join('\n  ');
}

// Group consecutive dates of the same production into one row.
function groupEvents(list) {
  const out = [];
  for (const e of list) {
    const last = out[out.length - 1];
    const key = (x) => [x.title_pl.replace(/\s*—.*$/, ''), x.venue, x.city].join('|');
    if (last && key(last.items[0]) === key(e) && !/premiera|prawykonanie/i.test(e.title_pl)) last.items.push(e);
    else out.push({ items: [e] });
  }
  return out;
}
// Event pages found by web search on 2026-12-17 for events stored without a link.
// Each one was opened and checked for date, place and performers before it was added here.
const EVENT_LINKS = {
  // RITO, Sauti Dúo, 12.10.2026, Auditorio Municipal: San Vicente del Raspeig "Octubre Cultural" programme
  '4c4ffc55-48f1-4a1c-99a3-b3127a750aff': 'https://www.comunitatvalenciana.com/es/alacant-alicante/sant-vicent-del-raspeig-san-vicente-del-raspeig/eventos/octubre-cultural',
  // PASIC 2026, Sauti Duo session, 12.11.2026 (presents the #Ecosophy commissions, including Change)
  'b5874a0b-d465-42be-a938-ee00a7268939': 'https://pas.org/pasic/artist/sauti-duo/',
};
for (const e of D.events) if (!e.link && EVENT_LINKS[e.id]) e.link = EVENT_LINKS[e.id];

// Press found by web search on 2026-12-17 that is not yet in the CMS.
// Each quote was copied from the article itself; the ellipsis marks a cut in the original sentence.
const EXTRA_REVIEWS = [
  {
    id: 'glissando-men-2023',
    quote_pl: 'Obiecujące pomysły przedstawiło też młodsze pokolenie artystek_ów dźwiękowych. (…) fortepianowe impresje okraszone delikatnymi preparacjami w Sonacie fortepianowej Aliny Dzięcioł.',
    quote_en: 'The younger generation of sound artists also brought promising ideas. (…) piano impressions seasoned with delicate preparations in Alina Dzięcioł\'s Piano Sonata. (Translated from Polish.)',
    author: 'Agata Pasińska',
    source: 'Glissando',
    title: 'Muzyka słuchana przez szkiełko. Musica Electronica Nova 2023',
    url: 'https://glissando.pl/relacje/muzyka-sluchana-przez-szkielko-2023/',
    date: '2023-07-12',
    work_slug: 'sonata',
  },
];
for (const r of EXTRA_REVIEWS) if (!D.reviews.some((x) => x.url === r.url)) D.reviews.push(r);
D.reviews.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const upcoming = D.events.filter((e) => e.date >= TODAY);
const past = D.events.filter((e) => e.date < TODAY).reverse();

function eventRow(g, lang, compact = false) {
  const S = STR[lang];
  const e = g.items[0];
  // One entry per day; several shows on the same day list their times underneath.
  const days = [];
  for (const x of g.items) {
    const d = days[days.length - 1];
    if (d && d.date === x.date) d.items.push(x); else days.push({ date: x.date, items: [x] });
  }
  const dates = days.map((d) => {
    const times = d.items.filter((x) => x.event_time);
    return `<li><time class="ev__day" datetime="${d.date}">${fmtDate(d.date, lang)}</time>${times.length ? `<span class="ev__times">${times.map((x) => `<time datetime="${x.date}T${esc(x.event_time)}">${esc(x.event_time)}</time>`).join('')}</span>` : ''}</li>`;
  }).join('');
  const place = [e.venue, e.city, lang === 'en' ? null : e.country].filter((x) => x && x.trim()).map(clean).map((x) => (lang === 'en' && EN_PLACE[x]) || x);
  const desc = L(e, 'description', lang);
  const role = L(e, 'role', lang);
  return `<li class="ev">
  <ul class="ev__dates">${dates}</ul>
  <div class="ev__body">
    <h3 class="ev__title">${t(L(e, 'title', lang))}</h3>
    ${place.length ? `<p class="ev__place">${place.map(esc).join(', ')}</p>` : ''}
    ${desc && !compact ? `<p class="ev__desc">${esc(desc)}</p>` : ''}
    ${role && !compact ? `<p class="ev__role">${esc(role)}</p>` : ''}
    ${e.link ? `<p><a class="ln" href="${esc(e.link)}" rel="noopener">${esc(S.eventPage)}</a></p>` : ''}
  </div>
</li>`;
}

function reviewBlock(r, lang, cls = 'quote') {
  const S = STR[lang];
  const quote = lang === 'en' && r.quote_en ? r.quote_en : r.quote_pl;
  return `<figure class="${cls}">
  <blockquote${r.url ? ` cite="${esc(r.url)}"` : ''}><p>${t(quote)}</p></blockquote>
  <figcaption>
    <span class="quote__author">${t(r.author)}</span>
    <span class="quote__src"><cite>${t(r.title)}</cite>, ${t(r.source)}${r.date ? `, <time datetime="${r.date}">${fmtDate(r.date, lang)}</time>` : ''}</span>
    ${r.url ? `<a class="ln" href="${esc(r.url)}" rel="noopener">${esc(S.readReview)}</a>` : ''}
  </figcaption>
</figure>`;
}

// ------------------------------------------------------------------ the score (peak)
// A graphic score drawn in SVG. Every mark carries data-t (0..1): the playhead
// position at which it lights. Marks past 0.72 dissolve; the waveform takes over.
function scoreSVG() {
  const W = 2400, gap = 34, y0 = 190;
  const lineY = (step) => y0 + 4 * gap - step * (gap / 2); // step 0 = bottom line, 8 = top line
  const parts = [];
  const note = (x, step, filled = true, stemUp = true) => {
    const y = lineY(step), tt = (x / W).toFixed(3);
    parts.push(`<g class="mk" data-t="${tt}"><ellipse cx="${x}" cy="${y}" rx="13" ry="9" transform="rotate(-22 ${x} ${y})" class="${filled ? 'nh' : 'nh nh--open'}"/>` +
      `<line class="st" x1="${stemUp ? x + 12 : x - 12}" x2="${stemUp ? x + 12 : x - 12}" y1="${y}" y2="${stemUp ? y - 92 : y + 92}"/></g>`);
  };
  // opening: a repeated dissonance (the "Secco" gesture), then rising quarter-tone steps
  [[140, 6], [190, 6], [240, 6], [290, 5]].forEach(([x, s]) => note(x, s));
  parts.push(`<g class="mk" data-t="${(140 / W).toFixed(3)}"><path class="bm" d="M152 ${lineY(6) - 92} L302 ${lineY(5) - 92}" /><path class="bm" d="M152 ${lineY(6) - 80} L302 ${lineY(5) - 80}"/></g>`);
  [[400, 1], [450, 2], [500, 3], [550, 4], [600, 5], [650, 7]].forEach(([x, s]) => note(x, s, x % 100 === 0));
  // quarter-tone accidentals (Rdza)
  [[386, 1], [486, 3], [586, 5]].forEach(([x, s]) => parts.push(`<g class="mk" data-t="${(x / W).toFixed(3)}"><path class="acc" d="M${x - 6} ${lineY(s) - 20} v40 M${x - 13} ${lineY(s) - 4} l14 -5 M${x - 13} ${lineY(s) + 8} l14 -5"/></g>`));
  // a cluster block
  parts.push(`<g class="mk" data-t="${(760 / W).toFixed(3)}"><rect class="cl" x="752" y="${lineY(8)}" width="26" height="${gap * 3}" rx="3"/><line class="st" x1="778" x2="778" y1="${lineY(8)}" y2="${lineY(8) - 80}"/></g>`);
  parts.push(`<g class="mk" data-t="${(840 / W).toFixed(3)}"><rect class="cl cl--open" x="832" y="${lineY(6)}" width="26" height="${gap * 2.5}" rx="3"/></g>`);
  // glissando into a held note with tremolo
  parts.push(`<g class="mk" data-t="${(930 / W).toFixed(3)}"><path class="gl" d="M930 ${lineY(2)} C 990 ${lineY(2)}, 1010 ${lineY(9)}, 1080 ${lineY(8)}"/></g>`);
  note(1100, 8, false, false);
  parts.push(`<g class="mk" data-t="${(1100 / W).toFixed(3)}"><path class="tr" d="M1070 ${lineY(8) + 40} l24 -10 M1070 ${lineY(8) + 52} l24 -10 M1070 ${lineY(8) + 64} l24 -10"/></g>`);
  // hairpin crescendo under the staff
  parts.push(`<g class="mk" data-t="${(1150 / W).toFixed(3)}"><path class="hp" d="M1150 ${y0 + 4 * gap + 70} L1420 ${y0 + 4 * gap + 52} M1150 ${y0 + 4 * gap + 70} L1420 ${y0 + 4 * gap + 88}"/></g>`);
  // mechanical ostinato: a grid of short notes (the "Grinding" machine)
  for (let i = 0; i < 9; i++) note(1200 + i * 44, i % 3 === 0 ? 3 : i % 3 === 1 ? 6 : 4, true, i % 2 === 0);
  parts.push(`<g class="mk" data-t="${(1200 / W).toFixed(3)}"><path class="bm" d="M1212 ${lineY(3) - 92} L1596 ${lineY(3) - 92}"/></g>`);
  // fermata over a wide breath, then a dense chord
  parts.push(`<g class="mk" data-t="${(1650 / W).toFixed(3)}"><path class="fm" d="M1630 ${y0 - 40} a24 24 0 0 1 48 0"/><circle class="fd" cx="1654" cy="${y0 - 46}" r="4"/></g>`);
  [[1654, 2], [1654, 4], [1654, 7]].forEach(([x, s]) => note(x, s, false, true));
  // waveform: notation dissolves into electronic sound
  let d = `M1720 ${lineY(4)}`;
  for (let x = 1720; x <= W; x += 6) {
    const k = (x - 1720) / (W - 1720);
    const amp = Math.sin(k * Math.PI) * 70 * (0.55 + 0.45 * Math.sin(x * 0.031)) ;
    d += ` L${x} ${(lineY(4) + Math.sin(x * 0.19) * amp).toFixed(1)}`;
  }
  return `<svg class="score" viewBox="0 70 ${W} 420" preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false">
  <g class="score__staff">${staffLines(W, gap, y0, 'sl')}</g>
  <g class="score__marks">${parts.join('')}</g>
  <path class="score__wave" d="${d}"/>
  <line class="score__head" x1="0" x2="0" y1="${y0 - 90}" y2="${y0 + 4 * gap + 90}"/>
</svg>`;
}

// ------------------------------------------------------------------ pages
function home(lang) {
  const S = STR[lang];
  const st = D.settings;
  const intro = L(st, 'intro', lang);
  const hi = D.awards.filter((a) => a.highlight);
  const ev = groupEvents(upcoming).slice(0, 3);
  const recs = recordingsVideo.filter((r) => ['grinding', 'change', 'rdza', 'synchronicznosci', 'swiatla-i-cienie', 'neuroses'].includes(r.work_slug));
  recs.sort((a, b) => ['grinding', 'change', 'rdza', 'synchronicznosci', 'swiatla-i-cienie', 'neuroses'].indexOf(a.work_slug) - ['grinding', 'change', 'rdza', 'synchronicznosci', 'swiatla-i-cienie', 'neuroses'].indexOf(b.work_slug));
  const workForRec = (r) => works.find((w) => w.slug === r.work_slug);

  return `${head(lang, S.metaTitle, S.metaDesc, '')}
<body class="page-home">
<div class="sc-grain" aria-hidden="true"></div>
${bar(lang, '', 'home')}

<nav class="rail" aria-label="${esc(S.indexLabel)}">
  <svg viewBox="0 0 28 220" aria-hidden="true"><g class="rail__staff">${[0, 1, 2, 3, 4].map((i) => `<line x1="${4 + i * 5}" x2="${4 + i * 5}" y1="0" y2="220"/>`).join('')}</g></svg>
  <ol>
    <li><a href="#preludio" data-rail="preludio"><span class="vh">${esc(S.railTop)}</span></a></li>
    <li><a href="#andante" data-rail="andante"><span class="vh">${esc(S.intro)}</span></a></li>
    <li><a href="#maestoso" data-rail="maestoso"><span class="vh">${esc(S.awards)}</span></a></li>
    <li><a href="#notturno" data-rail="notturno"><span class="vh">${esc(S.recordings)}</span></a></li>
    <li><a href="#allegretto" data-rail="allegretto"><span class="vh">${esc(S.upcomingHome)}</span></a></li>
    <li><a href="#coda" data-rail="coda"><span class="vh">${esc(S.nav.contact)}</span></a></li>
  </ol>
</nav>

<main id="main">

<!-- PRELUDIO: layered hero. Planes: grain (fixed), portrait in a widening light, name, staff lines in front, loose noteheads nearest. -->
<section id="preludio" class="hero" data-sc-act="flow" data-sc-spotlight>
  <div class="hero__portrait" data-sc-parallax="0.12">
    <picture>
      <source media="(max-width: 860px)" srcset="/assets/hero-portrait-m.webp">
      <img src="/assets/hero-portrait.webp" width="1100" height="1628" alt="${esc(S.portraitAlt)}" fetchpriority="high">
    </picture>
  </div>
  ${credit(lang, CREDIT.hero, 'credit--hero')}
  <div class="hero__light" aria-hidden="true"></div>
  <div class="hero__copy" data-sc-parallax="-0.05">
    <p class="hero__role"><span>${esc(S.role1)}</span><span>${esc(S.role2)}</span></p>
    <h1 class="hero__name"><span class="hero__first">Alina</span> <span class="hero__last">Dzięcioł</span></h1>
    <p class="hero__lede">${t(L(st, 'hero_text', lang))}</p>
    <p class="hero__actions"><a class="ln" href="${href(lang, 'works/')}">${esc(S.toCatalogue)}</a>
      <button class="sound" type="button" aria-pressed="false" data-on="${esc(S.soundOff)}" data-off="${esc(S.soundOn)}" title="${esc(S.soundHint)}" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="sound__cone" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="sound__waves" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>
        <span class="sound__label">${esc(S.soundOn)}</span>
      </button>
      <span class="sound__next" hidden>${esc(S.soundNext)} · <a class="ln" href="${href(lang, 'events/')}">${esc(S.soundCta)}</a></span>
    </p>
  </div>
  <svg class="hero__staff" viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true" data-sc-parallax="-0.16"><g>${staffLines(1600, 40, 20, 'sl')}</g></svg>
  <svg class="hero__near" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-sc-parallax="-0.34">
    <ellipse cx="1180" cy="760" rx="22" ry="15" transform="rotate(-22 1180 760)"/>
    <ellipse cx="1320" cy="690" rx="16" ry="11" transform="rotate(-22 1320 690)" class="o"/>
    <ellipse cx="160" cy="840" rx="18" ry="12" transform="rotate(-22 160 840)" class="o"/>
  </svg>
</section>

<!-- ANDANTE: the statement arrives once, on entry, and then stays put so it can be read at the reader's own pace.
     (It used to assemble word by word against scroll; on a short pin that ran faster than anyone can read.) -->
<section id="andante" class="andante" data-sc-act="flow" data-sc-drift="#121829">
  <img class="andante__plate" src="/assets/score-macro.webp" alt="" width="1600" height="1066" aria-hidden="true">
  <div class="andante__copy" data-sc-in data-sc-stagger="80">
    <p class="tempo">${esc(S.intro)}</p>
    <p class="andante__text">${t(intro)}</p>
    <p><a class="ln" href="${href(lang, 'about/')}">${esc(S.toAbout)}</a></p>
  </div>
</section>


<!-- MAESTOSO: the years stamp in one by one, once, when the section arrives (time-based, so it never outruns the reader) -->
<section id="maestoso" class="awards sc-section" data-sc-act="flow" data-sc-drift="#141b2e">
  <div class="awards__stage sc-wrap">
    <header class="sec-head"><h2 class="sec-title">${esc(S.awards)}</h2></header>
    <ol class="stamps" data-sc-in data-sc-stagger="80">
      ${hi.map((a, i) => `<li class="stamp">
        <span class="stamp__yr">${a.year}</span>
        <span class="stamp__what">${t(L(a, 'title', lang))}</span>
        <span class="stamp__where">${t(L(a, 'description', lang))}</span>
      </li>`).join('\n')}
    </ol>
    <p class="sec-more"><a class="ln" href="${href(lang, 'about/#awards')}">${esc(S.allAwards)}</a></p>
  </div>
</section>

<!-- SOTTO VOCE: press, set as a programme note -->
<section class="press sc-section" data-sc-act="flow">
  <div class="sc-wrap">
    <header class="sec-head"><h2 class="sec-title">${esc(S.press)}</h2></header>
    <div class="press__list" data-sc-in data-sc-stagger="80">
    ${D.reviews.map((r) => `<div class="press__item">${reviewBlock(r, lang)}</div>`).join('\n')}
    </div>
  </div>
</section>

<!-- NOTTURNO: recordings. Plain section head aligned to the content column; no photo band (the electronics photo moved to the contact page on 2026-12-17). -->
<section id="notturno" class="notturno" data-sc-act="flow" data-sc-drift="#0b0f1b">
  <header class="sc-wrap sec-head notturno__head">
    <h2 class="sec-title">${esc(S.recordings)}</h2>
    <p class="sc-body">${esc(S.recLead)}</p>
  </header>
  <div class="sc-wrap recs" data-sc-in data-sc-stagger="60">
    ${recs.map((r) => {
      const w = workForRec(r);
      return `<article class="rec">
      ${lite(r.embed_url, r.title, lang)}
      <h3 class="rec__title"><a href="${href(lang, `works/${r.work_slug}/`)}">${t(r.title)}</a></h3>
      <p class="rec__meta">${t(w ? L(w, 'forces', lang) : '')}${r.performers ? `<br>${t(perf(r.performers, lang))}` : ''}</p>
    </article>`;
    }).join('\n')}
    ${radio.map((r) => `<article class="rec rec--radio">
      <a class="radio" href="${esc(r.embed_url)}" rel="noopener">
        <span class="radio__kind">${esc(S.radio)}</span>
        <span class="radio__title">${t(r.title)}</span>
        <span class="radio__src">${t(r.performers)}</span>
        <span class="radio__desc">${t(L(r, 'description', lang))}</span>
        <span class="ln">${esc(S.listen)}</span>
      </a>
    </article>`).join('')}
  </div>
  <p class="sc-wrap sec-more notturno__more"><a class="ln" href="${href(lang, 'works/')}">${esc(S.allWorks)}</a><a class="ln" href="${href(lang, 'works/#theatre')}">${esc(S.theatreLink)}</a></p>
</section>


<!-- ALLEGRETTO: events as concert-programme rows -->
<section id="allegretto" class="events sc-section" data-sc-act="flow" data-sc-drift="#121829">
  <div class="sc-wrap">
    <header class="sec-head"><h2 class="sec-title">${esc(S.upcomingHome)}</h2></header>
    <ol class="evs" data-sc-in data-sc-stagger="60">${ev.map((g) => eventRow(g, lang, true)).join('\n')}</ol>
    <p class="sec-more"><a class="ln" href="${href(lang, 'events/')}">${esc(S.allEvents)}</a></p>
  </div>
</section>

<!-- CODA: the closing invitation. Last element; nothing moves after. -->
<section id="coda" class="coda coda--home" data-sc-act="flow" data-sc-drift="#121829">
  <div class="coda__copy">
    <h2 class="coda__title">${esc(S.codaTitle)}</h2>
    <p class="coda__act"><a class="cta" href="${href(lang, 'contact/')}">${esc(S.cta)}</a></p>
  </div>
  ${foot(lang)}
</section>

</main>
${scripts}
<script>ScrollCraft.mount(document.body);</script>
</body>
</html>`;
}

// Inner pages end with the footer only; the closing invitation lives on the home page and the contact page.
function shell(lang, path, current, title, desc, body, cls, coda = false) {
  return `${head(lang, title, desc, path)}
<body class="${cls}">
<div class="sc-grain" aria-hidden="true"></div>
${bar(lang, path, current)}
<main id="main" class="page">
${body}
</main>
<section class="coda coda--page${coda ? '' : ' coda--bare'}">
  ${coda ? `<div class="sc-wrap coda__copy">
    <h2 class="coda__title">${esc(STR[lang].codaTitle)}</h2>
    <p class="coda__act"><a class="cta" href="${href(lang, 'contact/')}">${esc(STR[lang].cta)}</a></p>
  </div>` : ''}
  ${foot(lang, current === 'contact')}
</section>
${scripts}
<script>ScrollCraft.mount(document.body);</script>
</body>
</html>`;
}

function theatreBlock(lang) {
  const S = STR[lang];
  return `<section id="theatre" class="theatre block" aria-labelledby="theatre-h">
    <header class="sec-head"><h2 class="sec-title" id="theatre-h">${esc(S.theatre)}</h2></header>
    <ol class="plays" data-sc-in data-sc-stagger="70">
      ${D.theatre.map((p) => `<li class="play">
        <span class="yr">${p.year}</span>
        <div class="play__body">
          <h3 class="play__title">${p.link ? `<a href="${esc(p.link)}" rel="noopener">${t(p.title)}</a>` : t(p.title)}</h3>
          <p class="play__role">${t(L(p, 'role', lang))}${p.director ? `<span class="soft"> · ${esc(S.director)}: ${t(p.director)}</span>` : ''}</p>
          ${L(p, 'description', lang) ? `<p class="play__desc">${t(L(p, 'description', lang))}</p>` : ''}
          ${p.poster_url ? `<img class="play__poster" src="${esc(p.poster_url)}" alt="" loading="lazy">` : ''}
          ${[p.audio_url, p.audio2_url].filter(Boolean).map((a) => `<audio controls preload="none" src="${esc(a)}"></audio>`).join('')}
        </div>
      </li>`).join('\n')}
    </ol>
</section>`;
}

function worksPage(lang) {
  const S = STR[lang];
  const count = (k) => works.filter((w) => w.kind === k).length;
  const kinds = [...new Set(works.map((w) => w.kind))].filter(Boolean).sort((a, b) => count(b) - count(a));
  const byYear = new Map();
  [...works].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'pl')).forEach((w) => {
    if (!byYear.has(w.year)) byYear.set(w.year, []);
    byYear.get(w.year).push(w);
  });
  const recCount = works.filter(hasVideo).length;
  // search text: title, instrumentation in both languages and type, folded to plain ASCII
  const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  const q = (w) => fold([w.title, w.forces_pl, w.forces_en, STR.pl.kinds[w.kind], STR.en.kinds[w.kind]].join(' '));
  const playIcon = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4L10.2 6z"/></svg>';
  const row = (w) => {
    const inner = `<span class="wl__t">${t(w.title)}</span>
          <span class="wl__f">${t(L(w, 'forces', lang))}</span>
          <span class="wl__k">${esc(S.kinds[w.kind] || w.kind)}${w.year_label ? `, <span class="nw">${esc(w.year_label)}</span>` : ''}</span>
          <span class="wl__rec">${hasVideo(w) ? `${playIcon}${esc(S.recording)}` : ''}</span>`;
    return `<li class="wl__row${w.catalog_only ? ' wl__row--plain' : ''}" data-kind="${w.kind}" data-rec="${hasVideo(w) ? 1 : 0}" data-q="${esc(q(w))}">
        ${w.catalog_only ? `<div class="wl__item">${inner}</div>` : `<a class="wl__item" href="${href(lang, `works/${w.slug}/`)}">${inner}</a>`}
      </li>`;
  };
  const body = `<div class="sc-wrap">
  <header class="page-head page-head--works">
    <h1 class="page-title">${esc(S.nav.works)}</h1>
    <p class="sc-body soft works-lead">${esc(S.worksLead)}</p>
    <p class="works-jump"><a class="ln" href="#theatre">${esc(S.theatreLink)}</a></p>
  </header>

  <section class="start" aria-labelledby="start-h">
    <h2 class="sec-title sec-title--sm" id="start-h">${esc(S.startHere)}</h2>
    <div class="recs recs--start">
      ${featured.map((w) => `<article class="rec">
        ${lite(videosFor(w)[0], w.title, lang)}
        <h3 class="rec__title"><a href="${href(lang, `works/${w.slug}/`)}">${t(w.title)}</a></h3>
        <p class="rec__meta">${t(L(w, 'forces', lang))}, <span class="yr">${esc(yearOf(w))}</span></p>
      </article>`).join('\n')}
    </div>
  </section>

  <div class="wl-tools" data-wl-tools data-total="${works.length}" data-shown="${esc(S.shown)}">
    <div class="wl-tools__row">
    <label class="wl-search"><span class="vh">${esc(S.search)}</span>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>
      <input type="search" placeholder="${esc(S.search)}" autocomplete="off" data-wl-q>
    </label>
      <button type="button" class="filters__rec chip" aria-pressed="false" data-wl-rec>${playIcon}${esc(S.withRec)} <span class="n">${recCount}</span></button>
    </div>
    <div class="filters" role="group" aria-label="${esc(S.filterKind)}">
      <button type="button" aria-pressed="true" data-kind="">${esc(S.all)} <span class="n">${works.length}</span></button>
      ${kinds.map((k) => `<button type="button" aria-pressed="false" data-kind="${k}">${esc(S.kindsPlural[k] || k)} <span class="n">${count(k)}</span></button>`).join('')}
    </div>
    <p class="wl-count" aria-live="polite" data-wl-count>${esc(S.shown.replace('{n}', works.length).replace('{total}', works.length))}</p>
  </div>

  <div class="wl" data-wl>
    ${[...byYear.entries()].map(([y, list]) => `<section class="wl__year" aria-labelledby="y${y}">
      <h2 class="wl__y yr" id="y${y}">${y}</h2>
      <ol class="wl__rows">
      ${list.map(row).join('\n      ')}
      </ol>
    </section>`).join('\n    ')}
    <div class="wl-empty" data-wl-empty hidden>
      <p>${esc(S.noMatch)}</p>
      <button type="button" class="ln wl-clear" data-wl-clear>${esc(S.clear)}</button>
    </div>
  </div>
  ${theatreBlock(lang)}
</div>`;
  return shell(lang, 'works/', 'works', `${S.nav.works} | Alina Dzięcioł`, S.worksDesc, body, 'page-works');
}

function workPage(lang, w) {
  const S = STR[lang];
  const desc = L(w, 'description', lang), extra = L(w, 'extra', lang), prem = L(w, 'premiere', lang);
  const revs = reviewsFor(w.slug);
  const body = `<article class="sc-wrap work">
  <header class="page-head">
    <p class="tempo"><a href="${href(lang, 'works/')}">${esc(S.back)}</a></p>
    <h1 class="page-title">${t(w.title)}</h1>
    <p class="work__forces">${t(L(w, 'forces', lang))}</p>
  </header>
  <dl class="facts">
    <div><dt>${lang === 'pl' ? 'Rok' : 'Year'}</dt><dd class="yr">${esc(yearOf(w))}</dd></div>
    ${w.duration ? `<div><dt>${esc(S.duration)}</dt><dd class="yr">${esc(w.duration)}</dd></div>` : ''}
    ${prem ? `<div class="facts__wide"><dt>${esc(S.premiere)}</dt><dd>${esc(prem)}</dd></div>` : ''}
    ${w.performers ? `<div class="facts__wide"><dt>${esc(S.performers)}</dt><dd>${t(perf(w.performers, lang))}</dd></div>` : ''}
  </dl>
  ${workVideos(w, lang)}
  ${desc ? `<div class="work__desc sc-body">${paras(desc)}</div>` : ''}
  ${extra ? `<p class="work__extra soft">${t(extra)}</p>` : ''}
  ${w.spotify_url ? `<p class="work__listen"><a class="ln" href="${esc(w.spotify_url)}" rel="noopener">${esc(S.spotify)}</a></p>` : ''}
  ${revs.map((r) => reviewBlock(r, lang, 'quote quote--pull')).join('')}
  ${(() => {
    const seq = [...detailed].sort((x, y) => y.year - x.year || x.title.localeCompare(y.title, 'pl'));
    const i = seq.indexOf(w), prev = seq[i - 1], next = seq[i + 1];
    const a = (x, cls, lbl) => x ? `<a class="pager__${cls}" href="${href(lang, `works/${x.slug}/`)}"><span class="pager__lbl">${esc(lbl)}</span><span class="pager__t">${t(x.title)}</span></a>` : '<span></span>';
    return `<nav class="pager" aria-label="${esc(S.nav.works)}">${a(prev, 'prev', S.prevWork)}${a(next, 'next', S.nextWork)}</nav>`;
  })()}
</article>`;
  return shell(lang, `works/${w.slug}/`, 'works', `${clean(w.title)} | Alina Dzięcioł`, `${clean(w.title)}, ${L(w, 'forces', lang)}. ${S.metaTitle}.`, body, 'page-work');
}

function aboutPage(lang) {
  const S = STR[lang];
  const bio = clean(L(D.settings, 'bio', lang)).split(/\n\s*\n/);
  // paragraph 5 (index 4) is the festivals paragraph: the electronics photo sits beside it
  const portraitCredit = CREDIT.railing;
  const body = `<div class="sc-wrap about">
  <header class="page-head"><h1 class="page-title">${esc(S.aboutTitle)}</h1></header>
  <div class="about__grid">
    <figure class="about__portrait" data-sc-tilt="3">
      <img src="/assets/portrait-railing.webp" width="1200" height="1600" alt="${esc(S.portraitAlt)}">
      ${portraitCredit ? `<figcaption>${esc(S.photo)} ${esc(portraitCredit)}</figcaption>` : ''}
    </figure>
    <div class="about__text sc-body">
      ${bio.map((p) => `<p>${esc(p)}</p>`).join('\n')}
      <h2 class="sec-title sec-title--sm">${esc(S.teaching)}</h2>
      <p>${t(L(D.settings, 'teaching', lang))} <a class="ln" href="${href(lang, 'contact/')}">${esc(S.teachingCta)}</a></p>
      <h2 class="sec-title sec-title--sm" id="awards">${esc(S.awardsAll)}</h2>
      <ol class="awl">${[...D.awards].sort((a, b) => b.year - a.year).map((a) => `<li><span class="yr">${a.year}</span><span><span class="awl__t">${t(L(a, 'title', lang))}</span>${L(a, 'description', lang) ? `<span class="awl__d">${t(L(a, 'description', lang))}</span>` : ''}</span></li>`).join('')}</ol>
    </div>
  </div>
</div>`;
  return shell(lang, 'about/', 'about', `${S.aboutTitle} | Alina Dzięcioł`, S.aboutDesc, body, 'page-about');
}

function eventsPage(lang) {
  const S = STR[lang];
  const body = `<div class="sc-wrap">
  <header class="page-head"><h1 class="page-title">${esc(S.events)}</h1></header>
  <section class="block"><h2 class="sec-title">${esc(S.upcoming)}</h2><ol class="evs">${groupEvents(upcoming).map((g) => eventRow(g, lang)).join('\n')}</ol></section>
  <details class="block archive">
    <summary><h2 class="sec-title">${esc(S.past)} <span class="archive__n">${past.length}</span></h2><svg class="archive__chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></summary>
    <ol class="evs evs--past">${groupEvents(past).map((g) => eventRow(g, lang)).join('\n')}</ol>
  </details>
</div>`;
  return shell(lang, 'events/', 'events', `${S.events} | Alina Dzięcioł`, S.eventsDesc, body, 'page-events');
}

function contactPage(lang) {
  const S = STR[lang];
  const st = D.settings;
  const social = [st.youtube && ['YouTube', st.youtube], st.instagram && ['Instagram', st.instagram], st.spotify && ['Spotify', st.spotify]].filter(Boolean);
  const body = `<div class="sc-wrap contact">
  <div class="contact__grid">
  <header class="page-head"><h1 class="page-title">${esc(S.contactTitle)}</h1><p class="contact__lead">${esc(S.contactLead)}</p></header>
  <div class="contact__main">
  <form class="cform" data-key="${FORM_KEY}" data-subject="${esc(S.form.subject)}" data-sending="${esc(S.form.sending)}" data-ok="${esc(S.form.ok)}" data-fail="${esc(S.form.fail)}" data-off="${esc(S.form.off)}">
    <div class="cform__row">
      <p class="cform__field"><label for="cf-name">${esc(S.form.name)}</label><input id="cf-name" name="name" type="text" autocomplete="name" required maxlength="120"></p>
      <p class="cform__field"><label for="cf-email">${esc(S.form.email)}</label><input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="200"></p>
    </div>
    <fieldset class="cform__topics"><legend>${esc(S.form.topic)}</legend>
      ${S.form.topics.map((t, i) => `<label class="cform__topic"><input type="radio" name="topic" value="${esc(t)}"${i === 0 ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}
    </fieldset>
    <p class="cform__field"><label for="cf-msg">${esc(S.form.message)}</label><textarea id="cf-msg" name="message" rows="5" required maxlength="5000"></textarea></p>
    <input class="cform__trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="cform__act"><button type="submit" class="cta">${esc(S.form.send)}</button></p>
    <p class="cform__status" role="status" aria-live="polite"></p>
  </form>
  <!-- Email reveal card removed for now (user, 2026-12-17); site.js still supports .contact__card[data-m] if it returns. -->
  ${social.length ? `<div class="contact__more"><p class="contact__label">${esc(S.elsewhere)}</p><p class="contact__social">${social.map(([n, u]) => `<a class="ln" href="${esc(u)}" rel="me">${n}</a>`).join('')}</p></div>` : ''}
  </div>
  <figure class="contact__photo">
    <picture>
      <source media="(max-width: 860px)" srcset="/assets/electronics-m.webp">
      <img src="/assets/electronics.webp" width="1920" height="1282" alt="${esc(S.electronicsAlt)}" loading="lazy">
    </picture>
    ${credit(lang, CREDIT.electronics)}
  </figure>
  </div>
</div>`;
  return shell(lang, 'contact/', 'contact', `${S.contactTitle} | Alina Dzięcioł`, S.contactLead, body, 'page-contact', false);
}

// ------------------------------------------------------------------ write
function write(rel, html) {
  const f = join(SITE, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const dir of ['en', 'works', 'about', 'events', 'contact']) if (existsSync(join(SITE, dir))) rmSync(join(SITE, dir), { recursive: true });
  for (const lang of ['pl', 'en']) {
    const p = lang === 'pl' ? '' : 'en/';
    write(`${p}index.html`, home(lang));
    write(`${p}works/index.html`, worksPage(lang));
    write(`${p}about/index.html`, aboutPage(lang));
    write(`${p}events/index.html`, eventsPage(lang));
    write(`${p}contact/index.html`, contactPage(lang));
    for (const w of detailed) write(`${p}works/${w.slug}/index.html`, workPage(lang, w));
  }
  console.log(`built ${2 * (5 + detailed.length)} pages, today=${TODAY}, upcoming=${upcoming.length}, past=${past.length}`);
}
