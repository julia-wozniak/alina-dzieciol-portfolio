-- Materials sent on 2026-12-18 (recordings). Applied after content-dec-2026.sql.

-- Sonata for piano and electronics: video on Alina's YouTube; the work gets its own page.
UPDATE works SET video_url = 'https://www.youtube.com/watch?v=7JpzkKjbPCg', catalog_only = false, updated_at = now()
WHERE slug = 'sonata';

-- Synchroniczności: replace the video with the cut version on Alina's YouTube.
UPDATE recordings SET embed_url = 'https://www.youtube.com/watch?v=xefWcFwgE74', updated_at = now()
WHERE work_id = (SELECT id FROM works WHERE slug = 'synchronicznosci') AND embed_url LIKE '%bMqYgiRaXNs%';
UPDATE works SET video_url = 'https://www.youtube.com/watch?v=xefWcFwgE74', updated_at = now()
WHERE slug = 'synchronicznosci';

-- Loops: second performance, Dmochowski/Wajdzik Duo at the Andrzej Krzanowski Accordion Competition.
INSERT INTO recordings (title, kind, embed_url, work_id, sort, featured, published, performers, description_pl, description_en)
SELECT 'Loops', 'video', 'https://www.youtube.com/watch?v=nDC1q_6Bruk', w.id, 1, false, true,
  'Dmochowski/Wajdzik Duo: Kamil Dmochowski, Józef Wajdzik',
  'Konkurs Akordeonowy im. Andrzeja Krzanowskiego, Czechowice-Dziedzice, 3.10.2026. Duet otrzymał II nagrodę.',
  'Andrzej Krzanowski Accordion Competition, Czechowice-Dziedzice, 3.10.2026. The duo won Second Prize.'
FROM works w WHERE w.slug = 'loops'
  AND NOT EXISTS (SELECT 1 FROM recordings r WHERE r.embed_url LIKE '%nDC1q_6Bruk%');

-- Alkagran 2026: the two chamber-category dates were swapped. Official audition schedule
-- (alkagran.pl/harmonogram-przesluchan, checked 2026-12-18): Batycki/Palmowski Duo Fri 2.10 13:15,
-- Dmochowski/Wajdzik Duo Sat 3.10 12:00.
UPDATE events SET event_date = DATE '2026-10-03', updated_at = now()
WHERE title_pl LIKE '„Loops”%' AND venue LIKE 'Konkurs Akordeonowy im. Andrzeja Krzanowskiego%' AND event_date = DATE '2026-10-02';
UPDATE events SET event_date = DATE '2026-10-02', updated_at = now()
WHERE title_pl LIKE '„Anhalonium”%' AND venue LIKE 'Konkurs Akordeonowy im. Andrzeja Krzanowskiego%' AND event_date = DATE '2026-10-03';

-- Album "New Reeds Resonance", released 18.12.2026 (announcement sent by the user on 2026-12-18).
UPDATE events SET
  title_pl = $q$Premiera płyty „New Reeds Resonance”$q$,
  title_en = $q$Album release: „New Reeds Resonance”$q$,
  description_pl = $q$Album z nagraniami utworów nagrodzonych i wyróżnionych w I Konkursie Kompozytorskim im. Józefa Świdra, organizowanym przez ZAiKS i Fundację „Przestrzeń dla sztuki”. Na płycie dwa utwory Aliny Dzięcioł: „Zeitstörung” i „Loops”, a także kompozycje Adama Falenty, Jana Sanejki, Pawła Konkola, Francesca Bottigliero i Aleksandra Jana Szopy. Wykonawcy: Maksymilian Lipień (obój), Piotr Lato (klarnet), Damian Lipień (fagot), Maciej Zimka i Wiesław Ochwat (akordeony).$q$,
  description_en = $q$An album of prize-winning and honourably mentioned works from the 1st Józef Świder Composition Competition, organised by ZAiKS and the Przestrzeń dla Sztuki Foundation. It includes two works by Alina Dzięcioł, „Zeitstörung” and „Loops”, alongside pieces by Adam Falenta, Jan Sanejko, Paweł Konkol, Francesco Bottigliero and Aleksander Jan Szopa. Performers: Maksymilian Lipień (oboe), Piotr Lato (clarinet), Damian Lipień (bassoon), Maciej Zimka and Wiesław Ochwat (accordions).$q$,
  updated_at = now()
WHERE event_date = DATE '2026-12-18' AND title_pl = 'Premiera płyty z dwoma utworami Aliny Dzięcioł';

UPDATE works SET
  extra_pl = $q$Nagranie w wykonaniu Macieja Zimki i Wiesława Ochwata (akordeony) ukazało się na płycie „New Reeds Resonance” (2026) z utworami nagrodzonymi i wyróżnionymi w I Konkursie Kompozytorskim im. Józefa Świdra.$q$,
  extra_en = $q$The recording by Maciej Zimka and Wiesław Ochwat (accordions) appears on the album „New Reeds Resonance” (2026), featuring prize-winning and honourably mentioned works from the 1st Józef Świder Composition Competition.$q$,
  updated_at = now()
WHERE slug IN ('loops', 'zeitstorung') AND coalesce(extra_pl, '') = '';
