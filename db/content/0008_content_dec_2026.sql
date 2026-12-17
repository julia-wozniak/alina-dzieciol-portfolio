-- Content update from Alina's materials (Google Drive, 2026-12-17). Data only; run after the schema migration
-- that adds works.catalog_only, works.year_label, and the reviews and theatre tables.

-- ---------- Bio ----------
UPDATE site_settings SET
bio_pl = $q$Alina Dzięcioł jest polską kompozytorką. Urodziła się 25 kwietnia 1998 roku w Nowym Tomyślu.

Ukończyła studia licencjackie na kierunku akordeon w klasie prof. Klaudiusza Barana i prof. Rafała Grząki na Uniwersytecie Muzycznym Fryderyka Chopina w Warszawie. Naukę kompozycji rozpoczęła w 2018 roku u Żanety Rydzewskiej, aktualnie kończy studia kompozytorskie w klasie prof. Agaty Zubel na Akademii Muzycznej im. Karola Lipińskiego we Wrocławiu.

Jej twórczość zdobyła uznanie na konkursach kompozytorskich w Polsce i za granicą. Zdobyła m.in. Nagrodę Główną w 9. Międzynarodowym Konkursie dla Młodych Kompozytorów im. Krzysztofa Pendereckiego (2026), I i III nagrodę w Ogólnopolskim Konkursie Kompozytorskim im. Józefa Świdra (2025), wyróżnienie honorowe w The Matan Givol International Composition Competition w Tel Awiwie (2022), wyróżnienie w Compositions for Human Rights w Wiedniu (2021) oraz II nagrodę (I nagrody nie przyznano) w Konkursie Kompozytorskim im. Tadeusza Bairda (2020).

Jest dwukrotną stypendystką Programu „Młoda Polska” Ministra Kultury i Dziedzictwa Narodowego za osiągnięcia artystyczne. Jako solistka i kameralistka zdobyła blisko 50 nagród i wyróżnień na ogólnopolskich i międzynarodowych konkursach wykonawczych.

Jej utwory były wykonywane na festiwalach i wydarzeniach muzycznych w Polsce, USA, Hiszpanii, Portugalii, Niemczech, Szwajcarii i Francji, m.in. na Festival Resonances (Bamberg), PASIC (Indianapolis), Mate Festival (Coimbra), Festival Partides (Cambrils), Microscopies (Katalonia), Microconciertos (Walencja), Percute (Catarroja), Re_Cre@ (Castellón de la Plana), Musikfestival Unternehmen Gegenwart (Ratyzbona), Musica Polonica Nova (Wrocław), Sanatorium Dźwięku (Sokołowsko), Na drodze do Nowej Harmonii (Kraków), Canti Spazializzati (Wrocław), Alkagranie (Czechowice-Dziedzice), na koncertach towarzyszących Warszawskiej Jesieni (Warszawa) i Musica Electronica Nova (Wrocław), a także podczas warsztatów dyrygenckich Akademii NOSPR prowadzonych przez Marin Alsop (Katowice).

Jej utwory wykonywali m.in. der/gelbe/klang ensemble für neue musik, SautiDuo, TriOssia, Boswil Ensemble, Alert Ensemble, JustDuo, Ensemble Kompopolex, New Accordion Quintet, duoAccosphere, Llleggiero Woodwind Trio, duo Zimka & Ochwat oraz Józef Wajdzik.$q$,
bio_en = $q$Alina Dzięcioł is a Polish composer. She was born on 25 April 1998 in Nowy Tomyśl.

She completed her bachelor's degree in accordion in the class of Prof. Klaudiusz Baran and Prof. Rafał Grząka at the Fryderyk Chopin University of Music in Warsaw. She began studying composition in 2018 with Żaneta Rydzewska and is currently completing her composition studies in the class of Prof. Agata Zubel at the Karol Lipiński Academy of Music in Wrocław.

Her work has been recognised at composition competitions in Poland and abroad. Her awards include the Grand Prize at the 9th Krzysztof Penderecki International Competition for Young Composers (2026), First and Third Prizes at the Józef Świder National Composition Competition (2025), an Honourable Mention at The Matan Givol International Composition Competition in Tel Aviv (2022), a Distinction at Compositions for Human Rights in Vienna (2021), and Second Prize (no First Prize awarded) at the Tadeusz Baird Composition Competition (2020).

She is a two-time recipient of the „Młoda Polska” scholarship of the Polish Minister of Culture and National Heritage for artistic achievement. As a soloist and chamber musician she has won nearly 50 prizes and distinctions at national and international performance competitions.

Her works have been performed at festivals and music events in Poland, the USA, Spain, Portugal, Germany, Switzerland and France, including Festival Resonances (Bamberg), PASIC (Indianapolis), Mate Festival (Coimbra), Festival Partides (Cambrils), Microscopies (Catalonia), Microconciertos (Valencia), Percute (Catarroja), Re_Cre@ (Castellón de la Plana), Musikfestival Unternehmen Gegenwart (Regensburg), Musica Polonica Nova (Wrocław), Sanatorium Dźwięku (Sokołowsko), Na drodze do Nowej Harmonii (Kraków), Canti Spazializzati (Wrocław), Alkagran (Czechowice-Dziedzice), concerts accompanying the Warsaw Autumn (Warsaw) and Musica Electronica Nova (Wrocław), and the NOSPR Academy conducting workshops led by Marin Alsop (Katowice).

Her music has been performed by, among others, der/gelbe/klang ensemble für neue musik, SautiDuo, TriOssia, Boswil Ensemble, Alert Ensemble, JustDuo, Ensemble Kompopolex, New Accordion Quintet, duoAccosphere, Llleggiero Woodwind Trio, duo Zimka & Ochwat and Józef Wajdzik.$q$,
updated_at = now();

-- ---------- Awards ----------
UPDATE awards SET title_pl = $q$Stypendium „Młoda Polska”$q$, title_en = $q$„Młoda Polska” scholarship$q$, updated_at = now()
WHERE title_pl LIKE 'Stypendium „Młoda Polska”%' AND year = 2026;

INSERT INTO awards (year, title_pl, title_en, description_pl, description_en, highlight, published, sort) VALUES
(2026, $q$Laureatka I edycji Programu CoCompose$q$, $q$Laureate of the 1st edition of the CoCompose programme$q$, $q$Instytut Adama Mickiewicza$q$, $q$Adam Mickiewicz Institute$q$, false, true, 5),
(2021, $q$Wyróżnienie$q$, $q$Distinction$q$, $q$Compositions for Human Rights, Wiedeń$q$, $q$Compositions for Human Rights, Vienna$q$, false, true, 6),
(2021, $q$Laureatka IV edycji Programu „Muzyka Naszych Czasów”$q$, $q$Laureate of the 4th edition of the „Muzyka Naszych Czasów” programme$q$, $q$$q$, $q$$q$, false, true, 7),
(2020, $q$III nagroda$q$, $q$Third Prize$q$, $q$XI Konkurs Kompozytorski im. Zygmunta Mycielskiego$q$, $q$11th Zygmunt Mycielski Composition Competition$q$, false, true, 8),
(2018, $q$Stypendium „Młoda Polska”$q$, $q$„Młoda Polska” scholarship$q$, $q$Program Ministra Kultury i Dziedzictwa Narodowego za osiągnięcia artystyczne. Zdobywczyni blisko 50 nagród i wyróżnień na ogólnopolskich i międzynarodowych konkursach wykonawczych jako solistka i kameralistka.$q$, $q$Programme of the Minister of Culture and National Heritage for artistic achievement. Winner of nearly 50 prizes and distinctions at national and international performance competitions as a soloist and chamber musician.$q$, false, true, 9);

-- ---------- Works: details for existing rows ----------
UPDATE works SET featured = true, sort = 0, duration = $q$8'$q$,
  premiere_pl = $q$24.10.2022, Wymiary Samotności, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$,
  premiere_en = $q$24.10.2022, Wymiary Samotności, Karol Lipiński Academy of Music in Wrocław$q$,
  performers = $q$Jan Styczyński (klarnet / clarinet), Tobiasz Urbaniak (akordeon / accordion), Olgierd Żemojtel (wiolonczela / cello), Szymon Wantuła (perkusja / percussion)$q$,
  description_pl = $q$„Młynek jest takim kawałkiem materii, w którą tchnięto ideę mielenia. Młynki mielą i dlatego istnieją. Ale nikt nie wie, co młynek znaczy w ogóle. Nikt nie wie, co wszystko znaczy w ogóle. Może młynek jest odpryskiem jakiegoś totalnego, fundamentalnego prawa przemiany, prawa, bez którego ten świat nie mógłby się obejść albo byłby zupełnie inny. Może młynki do kawy są osią rzeczywistości, wokół której to wszystko kręci się i rozwija, może są dla świata ważniejsze niż ludzie.” Olga Tokarczuk, „Prawiek i inne czasy”$q$,
  description_en = $q$Inspired by a passage on the coffee grinder from Olga Tokarczuk's novel „Primeval and Other Times”: a piece of matter into which the idea of grinding has been breathed, perhaps a fragment of a fundamental law of transformation around which the whole of reality turns.$q$,
  updated_at = now() WHERE slug = 'grinding';

UPDATE works SET featured = true, sort = 1, duration = $q$9'$q$, year = 2022, year_label = $q$2022–2023$q$,
  premiere_pl = $q$14.02.2023, re_cre@ contest, Fest-Mus, Conservatori Superior de Música Castelló (SautiDuo, II nagroda)$q$,
  premiere_en = $q$14.02.2023, re_cre@ contest, Fest-Mus, Conservatori Superior de Música Castelló (SautiDuo, Second Prize)$q$,
  performers = $q$SautiDuo: Magdalena Myrczik (marimba), David Almargo (wibrafon / vibraphone)$q$,
  description_pl = $q$Kompozycja powstała na zaproszenie SautiDuo w ramach projektu „Ecosophy”. Utwór zawiera warstwy symbolizujące człowieka oraz naturę, a jego forma jest inspirowana procesem refleksji nad nawykami szkodliwie wpływającymi na środowisko naturalne.$q$,
  description_en = $q$Written at the invitation of SautiDuo for the „Ecosophy” project. The piece contains layers symbolising humankind and nature, and its form is inspired by a process of reflection on habits that harm the natural environment.$q$,
  updated_at = now() WHERE slug = 'change';

UPDATE works SET featured = false, duration = $q$11'30''$q$, year_label = $q$2025–2026$q$,
  premiere_pl = $q$10.05.2026, Muzyczna Wyszywanka, Krakowski Międzynarodowy Festiwal Kompozytorów$q$,
  premiere_en = $q$10.05.2026, Muzyczna Wyszywanka, Kraków International Composers' Festival$q$,
  performers = $q$Alena Budzinakova-Palus (akordeon / accordion), Grzegorz Palus (akordeon / accordion), Maksymilian Lipień (obój / oboe), Piotr Lato (klarnet / clarinet), Damian Lipień (fagot / bassoon)$q$,
  updated_at = now() WHERE slug = 'pitch-machine';

UPDATE works SET featured = false, duration = $q$11'$q$,
  premiere_pl = $q$10.08.2025, Sanatorium Dźwięku Festiwal, Sokołowsko$q$, premiere_en = $q$10.08.2025, Sanatorium Dźwięku Festival, Sokołowsko$q$,
  performers = $q$Alina Dzięcioł (elektronika / electronics)$q$, updated_at = now()
  WHERE slug IN ('life-simulation-sewing-machine', 'sklejka');

UPDATE works SET duration = $q$9'30''$q$,
  premiere_pl = $q$5.10.2025, Koncert nagrodzonych kompozycji I Ogólnopolskiego Konkursu Kompozytorskiego im. Józefa Świdra (I nagroda), Festiwal „Na drodze do nowej harmonii”, Jastrzębie-Zdrój$q$,
  premiere_en = $q$5.10.2025, Prize-winners' concert of the 1st Józef Świder National Composition Competition (First Prize), „Na drodze do nowej harmonii” Festival, Jastrzębie-Zdrój$q$,
  performers = $q$Maciej Zimka, Wiesław Ochwat (akordeony / accordions)$q$, updated_at = now() WHERE slug = 'loops';

UPDATE works SET duration = $q$9'$q$, year_label = $q$2019–2025$q$,
  premiere_pl = $q$5.10.2025, Koncert nagrodzonych kompozycji I Ogólnopolskiego Konkursu Kompozytorskiego im. Józefa Świdra (III nagroda), Festiwal „Na drodze do nowej harmonii”, Jastrzębie-Zdrój$q$,
  premiere_en = $q$5.10.2025, Prize-winners' concert of the 1st Józef Świder National Composition Competition (Third Prize), „Na drodze do nowej harmonii” Festival, Jastrzębie-Zdrój$q$,
  performers = $q$Maciej Zimka, Wiesław Ochwat (akordeony / accordions)$q$, updated_at = now() WHERE slug = 'zeitstorung';

UPDATE works SET duration = $q$9'$q$, forces_pl = $q$akordeon ćwierćtonowy$q$, forces_en = $q$quarter-tone accordion$q$,
  premiere_pl = $q$27.04.2025, Koncert monograficzny Aliny Dzięcioł, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$,
  premiere_en = $q$27.04.2025, Monographic concert of Alina Dzięcioł, Karol Lipiński Academy of Music in Wrocław$q$,
  performers = $q$Józef Wajdzik (akordeon ćwierćtonowy / quarter-tone accordion)$q$,
  extra_pl = $q$Kompozycja powstała dzięki Funduszowi Popierania Twórczości (ZAiKS).$q$,
  extra_en = $q$Composed with the support of the ZAiKS Creative Support Fund.$q$,
  updated_at = now() WHERE slug = 'rdza';

UPDATE works SET duration = $q$7'$q$, video_url = $q$https://www.youtube.com/watch?v=qtXjA9X2Vyc$q$,
  premiere_pl = $q$27.04.2025, Koncert monograficzny Aliny Dzięcioł, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$,
  premiere_en = $q$27.04.2025, Monographic concert of Alina Dzięcioł, Karol Lipiński Academy of Music in Wrocław$q$,
  performers = $q$Karol Knapiński (dyrygent / conductor); PółChór: Alicja Turowska, Aleksandra Knapińska, Paula Stępień, Karolina Zając, Krzysztof Truskowski, Oskar Gomółka, Antoni Balasiński, Juliusz Stępień, Mikołaj Balasiński, Krzysztof Hertling$q$,
  description_pl = $q$„Koncentrat elektrycznego myślenia” w „Przyjacielu Automateusza” Stanisława Lema jest metalowym ziarenkiem, w które tchnięto życie. Owo metalowe ziarenko jest w stanie stać się przyjacielem. Fascynacja połączeniem przez autora dwóch skrajności (takich jak przyjaźń i kawałek metalu) w „jedną jedność” przyczyniła się do powstania kompozycji.$q$,
  description_en = $q$In Stanisław Lem's „Automatthew's Friend”, the „concentrate of electric thinking” is a tiny metal grain into which life has been breathed, and which is able to become a friend. The author's joining of two extremes (friendship and a piece of metal) into „one unity” gave rise to the piece.$q$,
  updated_at = now() WHERE slug = 'koncentrat-elektrycznego-myslenia';

-- Against and Trio: Alina does not want them presented in detail; they stay only in the full catalogue list.
UPDATE works SET catalog_only = true, featured = false, updated_at = now() WHERE slug IN ('against', 'trio');

-- ---------- Works: new detailed entries ----------
INSERT INTO works (slug, title, year, year_label, kind, forces_pl, forces_en, duration, premiere_pl, premiere_en, performers, description_pl, description_en, video_url, featured, published, sort) VALUES
('synchronicznosci', $q$Synchroniczności$q$, 2026, NULL, 'kameralny', $q$wiolonczela i akordeon$q$, $q$cello and accordion$q$, $q$12'$q$,
 $q$13.10.2026, VIII Krakowski Festiwal Akordeonowy, Aula Florianka w Krakowie$q$, $q$13.10.2026, 8th Kraków Accordion Festival, Aula Florianka, Kraków$q$,
 $q$Michał Bień (wiolonczela / cello), Krzysztof Madyda (akordeon / accordion)$q$,
 $q$Kompozycja powstała dzięki Programowi Zamówienia Kompozytorskie. Utwór jest inspirowany pojęciem synchroniczności wprowadzonym przez Carla Gustava Junga.$q$,
 $q$Commissioned through the Composers' Commissions programme. The piece is inspired by the concept of synchronicity introduced by Carl Gustav Jung.$q$,
 $q$https://www.youtube.com/watch?v=bMqYgiRaXNs$q$, false, true, 20),
('swiatla-i-cienie', $q$Światła i cienie$q$, 2026, NULL, 'kameralny', $q$flet i akordeon$q$, $q$flute and accordion$q$, $q$10'$q$,
 $q$31.10.2026, 4. Festival Muziko de nia tempo, Akademia Supraska, Supraśl$q$, $q$31.10.2026, 4th Muziko de nia tempo Festival, Akademia Supraska, Supraśl$q$,
 $q$Jan Chłap (flet / flute), Józef Wajdzik (akordeon / accordion)$q$,
 $q$Kompozycja inspirowana tytułowymi pojęciami, które przejawiają się w utworze na różnych płaszczyznach: kontrastowych rejestrach, grach międzyfakturalnych czy zniekształconych imitacjach.$q$,
 $q$Inspired by the title's concepts, which appear in the piece on several levels: contrasting registers, interplay between textures and distorted imitations.$q$,
 $q$https://www.youtube.com/watch?v=8FNocxw8ySU&t=338s$q$, false, true, 21),
('pancerz', $q$Pancerz$q$, 2024, NULL, 'elektroakustyczny', $q$disklavier i elektronika$q$, $q$disklavier and electronics$q$, $q$6'$q$,
 $q$22.06.2024, Spotkania na Dziedzińcu, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$, $q$22.06.2024, Spotkania na Dziedzińcu, Karol Lipiński Academy of Music in Wrocław$q$,
 $q$Alina Dzięcioł (elektronika / electronics)$q$, $q$$q$, $q$$q$,
 $q$https://www.youtube.com/watch?v=Ervp1uhOMD4$q$, false, true, 22),
('gorsetowanie', $q$GorSETowanie$q$, 2024, NULL, 'wokalny', $q$głos żeński i elektronika$q$, $q$female voice and electronics$q$, $q$5'$q$,
 $q$19.05.2024, Poetica Electronica, Międzynarodowy Festiwal Poezji Silesius, Wrocławski Dom Literatury$q$, $q$19.05.2024, Poetica Electronica, Silesius International Poetry Festival, Wrocław House of Literature$q$,
 $q$Alicja Turowska (głos / voice), Alina Dzięcioł (elektronika / electronics)$q$,
 $q$Kompozycja powstała do tekstu Anny Adamowicz „Jeszcze raz gorsetowanie”.$q$,
 $q$Written to Anna Adamowicz's text „Jeszcze raz gorsetowanie”.$q$,
 $q$https://www.youtube.com/watch?v=pQKaPUgJDjA&t=3746s$q$, false, true, 23),
('neuroses', $q$Neuroses$q$, 2024, $q$2023–2024$q$, 'kameralny', $q$trzy akordeony$q$, $q$three accordions$q$, $q$12'$q$,
 $q$22.04.2024, Koncert TriOssia, Hashtag Lab, Warszawa$q$, $q$22.04.2024, TriOssia concert, Hashtag Lab, Warsaw$q$,
 $q$TriOssia: Dawid Konrad Rydz, José Valente, Tobiasz Urbaniak (akordeony / accordions)$q$,
 $q$Utwór jest inspirowany objawami występującymi w nerwicach, takimi jak: niedosłyszenie, impulsywność, drętwienie dłoni, zmęczenie, uderzenia gorąca, przesadne reagowanie na zdarzenia, smutek, obłęd.$q$,
 $q$Inspired by symptoms of neuroses such as hearing loss, impulsiveness, numb hands, fatigue, hot flushes, overreacting to events, sadness and madness.$q$,
 $q$https://www.youtube.com/watch?v=9SIyrY_Hn38$q$, false, true, 24),
('the-soul-of-the-machine', $q$The soul of the machine$q$, 2022, NULL, 'kameralny', $q$zespół instrumentalny$q$, $q$instrumental ensemble$q$, $q$9'$q$,
 $q$7.12.2023, Koncert Kompozytorski, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$, $q$7.12.2023, Composers' Concert, Karol Lipiński Academy of Music in Wrocław$q$,
 $q$Piotr Bywales (dyrygent / conductor), Barbara Głogowska (flet / flute), Jan Styczyński (klarnet / clarinet), Tymoteusz Otto (puzon / trombone), Kornelia Radziszewska (skrzypce / violin), Dorota Malmor (altówka / viola), Olgierd Żemojtel (wiolonczela / cello), Karol Knapiński (fortepian / piano), Anna Górna (perkusja / percussion)$q$,
 $q$„Czy maszyna może mieć duszę? A jeśli każdy z nas jest pewnego rodzaju maszyną? Działamy automatycznie, powtarzamy czynności, nieustannie pracujemy, aby utrzymać się na powierzchni.” Wyróżnienie honorowe w The Matan Givol International Composition Competition w Tel Awiwie.$q$,
 $q$„Can a machine have a soul? And what if each of us is a kind of machine? We act automatically, repeat tasks and work constantly to stay afloat.” Honourable Mention at The Matan Givol International Composition Competition in Tel Aviv.$q$,
 $q$https://www.youtube.com/watch?v=FXfeKZzWYr8$q$, false, true, 25),
('in-trance', $q$In Trance$q$, 2022, NULL, 'kameralny', $q$kwintet akordeonowy$q$, $q$accordion quintet$q$, $q$10'$q$,
 $q$14.10.2022, VI Krakowski Festiwal Akordeonowy, Kraków$q$, $q$14.10.2022, 6th Kraków Accordion Festival, Kraków$q$,
 $q$New Accordion Quintet: Grzegorz Palus, Alena Budziňáková-Palus, Mateusz Dudek, Maciej Zimka (akordeony / accordions), Wiesław Ochwat (akordeon ćwierćtonowy / quarter-tone accordion)$q$,
 $q$Kompozycja inspirowana tytułowym pojęciem z zastosowaniem delikatnych różnic barwowych. Faktury nabudowują się poprzez nakładanie kolejnych elementów na powtarzający się szkielet rytmiczny.$q$,
 $q$Inspired by the title's concept and built on subtle differences of timbre. Textures accumulate as new elements are layered over a repeating rhythmic skeleton.$q$,
 $q$https://www.youtube.com/watch?v=V-A-RfTkA_U$q$, false, true, 26),
('anhalonium', $q$Anhalonium$q$, 2022, NULL, 'kameralny', $q$klarnet i akordeon$q$, $q$clarinet and accordion$q$, $q$9'$q$,
 $q$30.09.2022, XII Konkurs Akordeonowy im. Andrzeja Krzanowskiego, Czechowice-Dziedzice (JustDuo, I nagroda)$q$, $q$30.09.2022, 12th Andrzej Krzanowski Accordion Competition, Czechowice-Dziedzice (JustDuo, First Prize)$q$,
 $q$JustDuo: Jan Styczyński (klarnet / clarinet), Tobiasz Urbaniak (akordeon / accordion)$q$,
 $q$Kompozycja jest inspirowana esejem „Drzwi percepcji” Aldousa Huxleya.$q$,
 $q$Inspired by Aldous Huxley's essay „The Doors of Perception”.$q$,
 $q$https://www.youtube.com/watch?v=byZQ3K5rO5M&t=9837s$q$, false, true, 27),
('hues', $q$Hues$q$, 2021, NULL, 'kameralny', $q$flet i fortepian$q$, $q$flute and piano$q$, $q$10'$q$,
 $q$24.11.2021, Koncert Kompozytorski, Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu$q$, $q$24.11.2021, Composers' Concert, Karol Lipiński Academy of Music in Wrocław$q$,
 $q$Kinga Kubiak (flet / flute), Karol Knapiński (fortepian / piano)$q$,
 $q$Wyróżnienie w Compositions for Human Rights w Wiedniu.$q$, $q$Distinction at Compositions for Human Rights in Vienna.$q$,
 $q$https://www.youtube.com/watch?v=nWJOWy-_Og0&t=784s$q$, false, true, 28),
('secco', $q$Secco$q$, 2020, NULL, 'kameralny', $q$cztery klarnety$q$, $q$four clarinets$q$, $q$12'$q$,
 $q$Koncert finałowy Konkursu im. Tadeusza Bairda, Uniwersytet Muzyczny Fryderyka Chopina w Warszawie, czerwiec 2021$q$, $q$Final concert of the Tadeusz Baird Competition, Fryderyk Chopin University of Music, Warsaw, June 2021$q$,
 $q$Piotr Zawadzki, Piotr Thieu Quang, Mateusz Sowa, Krzysztof Galbarczyk (klarnety / clarinets)$q$,
 $q$II nagroda (I nie przyznano) w Ogólnopolskim Konkursie Kompozytorskim im. Tadeusza Bairda.$q$,
 $q$Second Prize (no First Prize awarded) at the Tadeusz Baird National Composition Competition.$q$,
 $q$https://www.youtube.com/watch?v=Kx1xbRyVITk&t=4630s$q$, false, true, 29)
ON CONFLICT (slug) DO NOTHING;

-- Second performance of Anhalonium
UPDATE works SET extra_pl = $q$Kolejne wykonanie: 3.10.2026, XIV Konkurs Akordeonowy im. Andrzeja Krzanowskiego, Czechowice-Dziedzice (Batycki/Palmowski Duo, I nagroda): Adrian Palmowski (klarnet), Kacper Batycki (akordeon). Nagranie pochodzi z tego wykonania.$q$,
  extra_en = $q$Further performance: 3.10.2026, 14th Andrzej Krzanowski Accordion Competition, Czechowice-Dziedzice (Batycki/Palmowski Duo, First Prize): Adrian Palmowski (clarinet), Kacper Batycki (accordion). The recording is from this performance.$q$
  WHERE slug = 'anhalonium';

-- ---------- Works: full catalogue (list only, no detail page) ----------
INSERT INTO works (slug, title, year, year_label, kind, forces_pl, forces_en, catalog_only, featured, published, sort) VALUES
('tenebris', $q$Tenebris$q$, 2018, NULL, 'solowy', $q$akordeon solo$q$, $q$accordion solo$q$, true, false, true, 100),
('piesn-o-pogrzebie', $q$Pieśń o pogrzebie$q$, 2019, NULL, 'wokalny', $q$sopran i fortepian$q$, $q$soprano and piano$q$, true, false, true, 100),
('station-5', $q$Station 5$q$, 2020, NULL, 'kameralny', $q$portatyw guzikowy i akordeon$q$, $q$button portative organ and accordion$q$, true, false, true, 100),
('the-key-game', $q$The Key game$q$, 2021, $q$2020–2021$q$, 'kameralny', $q$skrzypce, wiolonczela i fortepian$q$, $q$violin, cello and piano$q$, true, false, true, 100),
('gansemerneriebe', $q$Gansemerneriebe$q$, 2021, NULL, 'kameralny', $q$klarnet, akordeon, gitara elektryczna i fortepian$q$, $q$clarinet, accordion, electric guitar and piano$q$, true, false, true, 100),
('three-pieces-for-multipercussion', $q$Three pieces for multipercussion$q$, 2021, NULL, 'solowy', $q$multiperkusja$q$, $q$multipercussion$q$, true, false, true, 100),
('points', $q$Points$q$, 2021, NULL, 'kameralny', $q$klarnet basowy i fortepian$q$, $q$bass clarinet and piano$q$, true, false, true, 100),
('schizis', $q$Schizis$q$, 2021, NULL, 'wokalny', $q$chór mieszany$q$, $q$mixed choir$q$, true, false, true, 100),
('insomnia', $q$Insomnia$q$, 2022, $q$2021–2022$q$, 'orkiestrowy', $q$orkiestra smyczkowa$q$, $q$string orchestra$q$, true, false, true, 100),
('deformed-points', $q$Deformed Points$q$, 2022, NULL, 'kameralny', $q$klarnet, wiolonczela i fortepian$q$, $q$clarinet, cello and piano$q$, true, false, true, 100),
('from-the-earth', $q$From the Earth$q$, 2022, NULL, 'elektroniczny', $q$elektronika$q$, $q$electronics$q$, true, false, true, 100),
('lethargy', $q$Lethargy$q$, 2022, NULL, 'wokalny', $q$głos żeński i zespół$q$, $q$female voice and ensemble$q$, true, false, true, 100),
('one-flew-over-the-nest', $q$One Flew Over the Nest$q$, 2022, NULL, 'elektroakustyczny', $q$akordeon, perkusja, performer i elektronika$q$, $q$accordion, percussion, performer and electronics$q$, true, false, true, 100),
('ritual', $q$Ritual$q$, 2022, NULL, 'solowy', $q$multiperkusja$q$, $q$multipercussion$q$, true, false, true, 100),
('perspektywy', $q$Perspektywy$q$, 2023, $q$2022–2023$q$, 'kameralny', $q$dwa akordeony i organy$q$, $q$two accordions and organ$q$, true, false, true, 100),
('impresja', $q$Impresja$q$, 2023, NULL, 'kameralny', $q$flet, wiolonczela i perkusja$q$, $q$flute, cello and percussion$q$, true, false, true, 100),
('sonata', $q$Sonata$q$, 2023, NULL, 'elektroakustyczny', $q$fortepian i elektronika$q$, $q$piano and electronics$q$, true, false, true, 100),
('sewan', $q$Sewan$q$, 2023, NULL, 'kameralny', $q$flet, obój, fagot, skrzypce, altówka, wiolonczela i dwie perkusje$q$, $q$flute, oboe, bassoon, violin, viola, cello and two percussion$q$, true, false, true, 100),
('repeat', $q$Repeat$q$, 2024, NULL, 'elektroakustyczny', $q$organy i organy MIDI$q$, $q$organ and MIDI organ$q$, true, false, true, 100),
('procesy-w-czterech-fazach', $q$Procesy w czterech fazach$q$, 2024, NULL, 'elektroniczny', $q$elektronika$q$, $q$electronics$q$, true, false, true, 100),
('paragnomen', $q$Paragnomen$q$, 2025, NULL, 'elektroakustyczny', $q$flet, klarnet, skrzypce, altówka, wiolonczela i elektronika$q$, $q$flute, clarinet, violin, viola, cello and electronics$q$, true, false, true, 100),
('anima-vs-animus', $q$Anima vs. Animus$q$, 2025, $q$2024–2025$q$, 'solowy', $q$puzon basowy$q$, $q$bass trombone$q$, true, false, true, 100),
('kanalowe', $q$kanałowe$q$, 2025, $q$2024–2025$q$, 'elektroniczny', $q$elektronika na żywo$q$, $q$live electronics$q$, true, false, true, 100),
('impulsy', $q$Impulsy$q$, 2025, NULL, 'elektroakustyczny', $q$cztery akordeony i elektronika$q$, $q$four accordions and electronics$q$, true, false, true, 100),
('anima-vs-animus-2', $q$Anima vs. Animus 2$q$, 2026, $q$2024–2026$q$, 'elektroakustyczny', $q$puzon i elektronika$q$, $q$trombone and electronics$q$, true, false, true, 100),
('double-bind', $q$Double bind$q$, 2026, NULL, 'wokalny', $q$cztery głosy, keyboard i dwóch perkusistów$q$, $q$four voices, keyboard and two percussionists$q$, true, false, true, 100),
('x1-x8', $q$X1-X8$q$, 2026, NULL, 'elektroniczny', $q$elektronika$q$, $q$electronics$q$, true, false, true, 100)
ON CONFLICT (slug) DO NOTHING;

-- ---------- Recordings ----------
INSERT INTO recordings (kind, title, performers, embed_url, work_id, featured, published, sort)
SELECT 'video', w.title, v.perf, v.url, w.id, false, true, v.s FROM (VALUES
  ('synchronicznosci', $q$Michał Bień, Krzysztof Madyda$q$, $q$https://www.youtube.com/watch?v=bMqYgiRaXNs$q$, 10),
  ('swiatla-i-cienie', $q$Jan Chłap, Józef Wajdzik$q$, $q$https://www.youtube.com/watch?v=8FNocxw8ySU&t=338s$q$, 11),
  ('koncentrat-elektrycznego-myslenia', $q$PółChór, Karol Knapiński$q$, $q$https://www.youtube.com/watch?v=qtXjA9X2Vyc$q$, 12),
  ('neuroses', $q$TriOssia$q$, $q$https://www.youtube.com/watch?v=9SIyrY_Hn38$q$, 13),
  ('pancerz', $q$Alina Dzięcioł$q$, $q$https://www.youtube.com/watch?v=Ervp1uhOMD4$q$, 14),
  ('gorsetowanie', $q$Alicja Turowska, Alina Dzięcioł$q$, $q$https://www.youtube.com/watch?v=pQKaPUgJDjA&t=3746s$q$, 15),
  ('the-soul-of-the-machine', $q$Piotr Bywales, zespół / ensemble$q$, $q$https://www.youtube.com/watch?v=FXfeKZzWYr8$q$, 16),
  ('in-trance', $q$New Accordion Quintet$q$, $q$https://www.youtube.com/watch?v=V-A-RfTkA_U$q$, 17),
  ('anhalonium', $q$Batycki/Palmowski Duo$q$, $q$https://www.youtube.com/watch?v=byZQ3K5rO5M&t=9837s$q$, 18),
  ('hues', $q$Kinga Kubiak, Karol Knapiński$q$, $q$https://www.youtube.com/watch?v=nWJOWy-_Og0&t=784s$q$, 19),
  ('secco', $q$Piotr Zawadzki, Piotr Thieu Quang, Mateusz Sowa, Krzysztof Galbarczyk$q$, $q$https://www.youtube.com/watch?v=Kx1xbRyVITk&t=4630s$q$, 20)
) AS v(slug, perf, url, s) JOIN works w ON w.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM recordings r WHERE r.embed_url = v.url);

UPDATE recordings SET performers = $q$Maciej Zimka, Wiesław Ochwat$q$ WHERE title IN ('Loops', 'Zeitstörung') AND coalesce(performers, '') = '';
UPDATE recordings SET performers = $q$SautiDuo$q$ WHERE title = 'Change' AND coalesce(performers, '') = '';
UPDATE recordings SET performers = $q$Józef Wajdzik$q$ WHERE title = 'Rdza' AND coalesce(performers, '') = '';

INSERT INTO recordings (kind, title, performers, description_pl, description_en, embed_url, featured, published, sort)
SELECT 'radio', $q$Nowa Polska: Alina Dzięcioł$q$, $q$Polskie Radio Dwójka$q$,
  $q$„Alina Dzięcioł: kompozytorski talent szlifowany pod okiem Agaty Zubel”. Audycja Ewy Szczecińskiej z rozmową z kompozytorką.$q$,
  $q$„Alina Dzięcioł: a compositional talent honed under Agata Zubel”. Radio programme by Ewa Szczecińska with an interview with the composer (in Polish).$q$,
  $q$https://www.polskieradio.pl/dwojka/audycje/nowa-polska,8315/odcinek/alina-dzieciol-kompozytorski-talent-szlifowany-pod-okiem-agaty-zubel,2220d466-c2e5-477c-bc13-107730d7c897$q$,
  false, true, 30
WHERE NOT EXISTS (SELECT 1 FROM recordings WHERE kind = 'radio');

-- ---------- Reviews ----------
INSERT INTO reviews (quote_pl, quote_en, author, source, title, published_on, url, work_id, published, sort)
SELECT $q$W pamięć zapadło również zamykające koncert Secco (godło TotoXro) na kwartet klarnetów. Kompozycję spajał motyw repetycji: szybkie powtórzenie dominantowych dysonansów z początku utworu, z czasem wyłaniało się w nowych wariantach, by pod koniec stać się przyczynkiem do obsesyjnego, zniekształconego kadencjonowania.$q$,
  $q$Also memorable was Secco for clarinet quartet, which closed the concert. The piece was held together by a motif of repetition: the rapid reiteration of dominant dissonances from the opening gradually re-emerged in new variants, until towards the end it became the trigger for an obsessive, distorted cadencing. (Translated from Polish.)$q$,
  $q$Karolina Dąbek$q$, $q$Pisane ze słuchu$q$, $q$Słuchanie w ciemno$q$, DATE '2021-06-20', $q$https://pisanezesluchu.pl/konce-konkurs-baird/$q$,
  (SELECT id FROM works WHERE slug = 'secco'), true, 1
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE source = 'Pisane ze słuchu');

INSERT INTO reviews (quote_pl, quote_en, author, source, title, published_on, url, work_id, published, sort)
SELECT $q$Młody artysta jako jedyny uczestnik wykorzystał w swoim programie akordeon ćwierćtonowy i napisane dla niego przez Alinę Dzięcioł bardzo efektowne dzieło – Rdza. W jego grze pasja, ogromne zaangażowanie zderzone jest z wrażliwością na detal.$q$,
  $q$The young artist was the only participant to use a quarter-tone accordion in his programme, with a highly effective work written for him by Alina Dzięcioł: Rdza. In his playing, passion and great commitment meet a sensitivity to detail. (Translated from Polish.)$q$,
  $q$Elżbieta Rosińska$q$, $q$Ruch Muzyczny$q$, $q$Akordeonowe święto$q$, DATE '2026-10-28', $q$https://ruchmuzyczny.pl/article/6647-akordeonowe-swieto$q$,
  (SELECT id FROM works WHERE slug = 'rdza'), true, 0
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE source = 'Ruch Muzyczny');

-- ---------- Theatre music and performance ----------
INSERT INTO theatre (year, title, director, description_pl, description_en, role_pl, role_en, link, published, sort)
SELECT * FROM (VALUES
  (2024, $q$Stłuc. Kręgosłup Tytanii Skrzydło$q$, $q$$q$,
   $q$Premiera książki Anny Adamowicz w formie muzyczno-słowno-ruchowego performansu (34'). Klub Proza, Wrocławski Dom Literatury, 12.09.2024. Anna Adamowicz (wiersze), Alina Dzięcioł (muzyka, elektronika), Antonina Tosiek (reżyseria ruchu scenicznego, scenografia i kostiumy). Warstwa muzyczna inspirowana wierszami Anny Adamowicz.$q$,
   $q$Launch of Anna Adamowicz's book as a performance of music, words and movement (34'). Klub Proza, Wrocław House of Literature, 12.09.2024. Anna Adamowicz (poems), Alina Dzięcioł (music, electronics), Antonina Tosiek (movement direction, set and costumes). The music is inspired by Anna Adamowicz's poems.$q$,
   $q$Muzyka (elektronika)$q$, $q$Music (electronics)$q$, $q$https://www.youtube.com/watch?v=6QIWzXLX-_w$q$, true, 0),
  (2025, $q$Domek Wałmistrza. Remix$q$, $q$Karol Bijata$q$, $q$$q$, $q$$q$, $q$Muzyka$q$, $q$Music$q$, NULL, true, 1),
  (2026, $q$Mój niepokój ma przy sobie broń$q$, $q$Karol Bijata$q$, $q$Tekst: Mateusz Pakuła. Scena Sztuki Teatralno-Aktorskiej STA, Poznań.$q$, $q$Text: Mateusz Pakuła. Scena Sztuki Teatralno-Aktorskiej STA, Poznań.$q$, $q$Muzyka i wykonanie na żywo$q$, $q$Music and live performance$q$, NULL, true, 2),
  (2026, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Karol Bijata$q$,
   $q$Teatr Nowy w Poznaniu, Trzecia Scena. Reżyseria i opracowanie tekstu: Karol Bijata. Muzyka: Alina Dzięcioł, Przemysław Śledź. Scenografia i kostiumy: Natalia Borys. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$,
   $q$Teatr Nowy, Poznań, Third Stage. Direction and text adaptation: Karol Bijata. Music: Alina Dzięcioł, Przemysław Śledź. Set and costumes: Natalia Borys. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$,
   $q$Dźwięki i muzyka (z Przemysławem Śledziem)$q$, $q$Sound and music (with Przemysław Śledź)$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, true, 3),
  (2026, $q$Bajki z Królestwa Lailonii$q$, $q$Karol Bijata$q$, $q$Teatr Miejski Miniatura, Gdańsk. Spektakl inspirowany utworami Leszka Kołakowskiego. Premiera 28.11.2026.$q$, $q$Teatr Miejski Miniatura, Gdańsk. Inspired by the writings of Leszek Kołakowski. Premiere 28.11.2026.$q$, $q$Muzyka$q$, $q$Music$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, true, 4)
) AS v(year, title, director, description_pl, description_en, role_pl, role_en, link, published, sort)
WHERE NOT EXISTS (SELECT 1 FROM theatre);

-- ---------- Events ----------
INSERT INTO events (event_date, event_time, title_pl, title_en, venue, city, country, description_pl, description_en, role_pl, role_en, link, archived, published)
SELECT v.* FROM (VALUES
  (DATE '2026-09-28', NULL::text, $q$„Rdza” na akordeon ćwierćtonowy$q$, $q$„Rdza” for quarter-tone accordion$q$, $q$Music Career Days$q$, $q$Düsseldorf$q$, $q$Niemcy$q$, $q$Józef Wajdzik (akordeon ćwierćtonowy).$q$, $q$Józef Wajdzik (quarter-tone accordion).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL::text, false, true),
  (DATE '2026-10-02', NULL, $q$„Loops” na dwa akordeony$q$, $q$„Loops” for two accordions$q$, $q$Konkurs Akordeonowy im. Andrzeja Krzanowskiego, Alkagran$q$, $q$Czechowice-Dziedzice$q$, $q$Polska$q$, $q$Dmochowski/Wajdzik Duo: Kamil Dmochowski, Józef Wajdzik (akordeony). Duet otrzymał II nagrodę.$q$, $q$Dmochowski/Wajdzik Duo: Kamil Dmochowski, Józef Wajdzik (accordions). The duo won Second Prize.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-03', NULL, $q$„Anhalonium” na klarnet i akordeon$q$, $q$„Anhalonium” for clarinet and accordion$q$, $q$Konkurs Akordeonowy im. Andrzeja Krzanowskiego, Alkagran$q$, $q$Czechowice-Dziedzice$q$, $q$Polska$q$, $q$Batycki/Palmowski Duo: Kacper Batycki (akordeon), Adrian Palmowski (klarnet). Duet otrzymał I nagrodę.$q$, $q$Batycki/Palmowski Duo: Kacper Batycki (accordion), Adrian Palmowski (clarinet). The duo won First Prize.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-06', NULL, $q$„Rdza” na akordeon ćwierćtonowy$q$, $q$„Rdza” for quarter-tone accordion$q$, $q$Musik in den Häusern der Stadt$q$, $q$Kolonia$q$, $q$Niemcy$q$, $q$Józef Wajdzik (akordeon ćwierćtonowy).$q$, $q$Józef Wajdzik (quarter-tone accordion).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-08', NULL, $q$„Rdza” na akordeon ćwierćtonowy$q$, $q$„Rdza” for quarter-tone accordion$q$, $q$Klassik-Bühne Rhein-Sieg$q$, $q$Siegburg$q$, $q$Niemcy$q$, $q$Józef Wajdzik (akordeon ćwierćtonowy).$q$, $q$Józef Wajdzik (quarter-tone accordion).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-10', NULL, $q$„Anima vs. Animus 2” na puzon i elektronikę, prawykonanie$q$, $q$„Anima vs. Animus 2” for trombone and electronics, world premiere$q$, $q$Musikfestival Unternehmen Gegenwart$q$, $q$Ratyzbona$q$, $q$Niemcy$q$, $q$Wojciech Jeliński (puzon), Mateusz Ryczek (elektronika).$q$, $q$Wojciech Jeliński (trombone), Mateusz Ryczek (electronics).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-12', NULL, $q$„Change” na wibrafon i marimbę$q$, $q$„Change” for vibraphone and marimba$q$, $q$RITO$q$, $q$San Vicente del Raspeig$q$, $q$Hiszpania$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-13', NULL, $q$„Synchroniczności” na wiolonczelę i akordeon, prawykonanie$q$, $q$„Synchroniczności” for cello and accordion, world premiere$q$, $q$Koncert Prawykonań, VIII Krakowski Festiwal Akordeonowy, Aula Florianka$q$, $q$Kraków$q$, $q$Polska$q$, $q$Michał Bień (wiolonczela), Krzysztof Madyda (akordeon).$q$, $q$Michał Bień (cello), Krzysztof Madyda (accordion).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-23', NULL, $q$„Repeat” na organy i organy MIDI$q$, $q$„Repeat” for organ and MIDI organ$q$, $q$Hyper-Midi-Orgel Klangforschung des Altneuen, Hauptkirche St. Nikolai am Klosterstern$q$, $q$Hamburg$q$, $q$Niemcy$q$, $q$Jan Przegendza (organy), Maciej Michaluk (elektronika).$q$, $q$Jan Przegendza (organ), Maciej Michaluk (electronics).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-10-31', NULL, $q$„Światła i cienie” na flet i akordeon, prawykonanie$q$, $q$„Światła i cienie” for flute and accordion, world premiere$q$, $q$4. Festival Muziko de nia tempo, Akademia Supraska$q$, $q$Supraśl$q$, $q$Polska$q$, $q$Chłap & Wajdzik Duo: Jan Chłap (flet), Józef Wajdzik (akordeon).$q$, $q$Chłap & Wajdzik Duo: Jan Chłap (flute), Józef Wajdzik (accordion).$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-11-06', NULL, $q$„Change” na wibrafon i marimbę$q$, $q$„Change” for vibraphone and marimba$q$, $q$#Ecosophy$q$, $q$San Juan$q$, $q$$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-11-12', NULL, $q$„Change” na wibrafon i marimbę$q$, $q$„Change” for vibraphone and marimba$q$, $q$PASIC$q$, $q$Indianapolis$q$, $q$USA$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$SautiDuo: Magdalena Myrczik, David Almargo.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-12-13', NULL, $q$VI edycja warsztatów dyrygenckich z Marin Alsop$q$, $q$6th conducting workshop with Marin Alsop$q$, $q$Narodowa Orkiestra Symfoniczna Polskiego Radia$q$, $q$Katowice$q$, $q$Polska$q$, $q$Fragmenty utworów powstałych na zamówienie NOSPR w ramach programu composer.pl.$q$, $q$Excerpts from works commissioned by NOSPR through the composer.pl programme.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2026-12-18', NULL, $q$Premiera płyty z dwoma utworami Aliny Dzięcioł$q$, $q$Album release featuring two works by Alina Dzięcioł$q$, $q$$q$, $q$$q$, $q$$q$, $q$$q$, $q$$q$, $q$Kompozycja$q$, $q$Composition$q$, $q$https://www.facebook.com/photo/?fbid=122144802567175784&set=a.122095314741175784$q$, false, true),
  (DATE '2027-01-03', $q$15:00$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Teatr Miejski Miniatura$q$, $q$Gdańsk$q$, $q$Polska$q$, $q$Spektakl w reżyserii Karola Bijaty, inspirowany utworami Leszka Kołakowskiego.$q$, $q$Directed by Karol Bijata, inspired by the writings of Leszek Kołakowski.$q$, $q$Muzyka: Alina Dzięcioł$q$, $q$Music: Alina Dzięcioł$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, false, true),
  (DATE '2027-01-09', $q$10:00$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Teatr Miejski Miniatura$q$, $q$Gdańsk$q$, $q$Polska$q$, $q$Spektakl w reżyserii Karola Bijaty, inspirowany utworami Leszka Kołakowskiego.$q$, $q$Directed by Karol Bijata, inspired by the writings of Leszek Kołakowski.$q$, $q$Muzyka: Alina Dzięcioł$q$, $q$Music: Alina Dzięcioł$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, false, true),
  (DATE '2027-01-09', $q$15:00$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Teatr Miejski Miniatura$q$, $q$Gdańsk$q$, $q$Polska$q$, $q$Spektakl w reżyserii Karola Bijaty, inspirowany utworami Leszka Kołakowskiego.$q$, $q$Directed by Karol Bijata, inspired by the writings of Leszek Kołakowski.$q$, $q$Muzyka: Alina Dzięcioł$q$, $q$Music: Alina Dzięcioł$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, false, true),
  (DATE '2027-01-10', $q$10:00$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Teatr Miejski Miniatura$q$, $q$Gdańsk$q$, $q$Polska$q$, $q$Spektakl w reżyserii Karola Bijaty, inspirowany utworami Leszka Kołakowskiego.$q$, $q$Directed by Karol Bijata, inspired by the writings of Leszek Kołakowski.$q$, $q$Muzyka: Alina Dzięcioł$q$, $q$Music: Alina Dzięcioł$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, false, true),
  (DATE '2027-01-10', $q$15:00$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Bajki z Królestwa Lailonii$q$, $q$Teatr Miejski Miniatura$q$, $q$Gdańsk$q$, $q$Polska$q$, $q$Spektakl w reżyserii Karola Bijaty, inspirowany utworami Leszka Kołakowskiego.$q$, $q$Directed by Karol Bijata, inspired by the writings of Leszek Kołakowski.$q$, $q$Muzyka: Alina Dzięcioł$q$, $q$Music: Alina Dzięcioł$q$, $q$https://teatrminiatura.pl/r/bajki-z-krolestwa-lailonii-6/$q$, false, true),
  (DATE '2027-01-17', NULL, $q$„Double bind” na cztery głosy, keyboard i dwóch perkusistów, prawykonanie$q$, $q$„Double bind” for four voices, keyboard and two percussionists, world premiere$q$, $q$Gare du Nord$q$, $q$Bazylea$q$, $q$Szwajcaria$q$, $q$SoloVoices i The Stone Alphabet.$q$, $q$SoloVoices and The Stone Alphabet.$q$, $q$Kompozycja$q$, $q$Composition$q$, NULL, false, true),
  (DATE '2027-02-26', $q$18:00$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Teatr Nowy, Trzecia Scena$q$, $q$Poznań$q$, $q$Polska$q$, $q$Reżyseria i opracowanie tekstu: Karol Bijata. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$, $q$Direction and text adaptation: Karol Bijata. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$, $q$Muzyka: Alina Dzięcioł, Przemysław Śledź$q$, $q$Music: Alina Dzięcioł, Przemysław Śledź$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, false, true),
  (DATE '2027-02-27', $q$18:00$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Teatr Nowy, Trzecia Scena$q$, $q$Poznań$q$, $q$Polska$q$, $q$Reżyseria i opracowanie tekstu: Karol Bijata. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$, $q$Direction and text adaptation: Karol Bijata. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$, $q$Muzyka: Alina Dzięcioł, Przemysław Śledź$q$, $q$Music: Alina Dzięcioł, Przemysław Śledź$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, false, true),
  (DATE '2027-02-28', $q$17:00$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Teatr Nowy, Trzecia Scena$q$, $q$Poznań$q$, $q$Polska$q$, $q$Reżyseria i opracowanie tekstu: Karol Bijata. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$, $q$Direction and text adaptation: Karol Bijata. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$, $q$Muzyka: Alina Dzięcioł, Przemysław Śledź$q$, $q$Music: Alina Dzięcioł, Przemysław Śledź$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, false, true),
  (DATE '2027-03-07', NULL, $q$„Utwór generatywny na 54 tokeny” na chór mieszany, prawykonanie$q$, $q$„Utwór generatywny na 54 tokeny” for mixed choir, world premiere$q$, $q$Festiwal Prawykonań, Koncert polichóralny NOSPR$q$, $q$Katowice$q$, $q$Polska$q$, $q$Camerata Silesia, Miłosz Bembinow (dyrygent). Obiekt tekstowy i jego koncepcja: Karol Bijata.$q$, $q$Camerata Silesia, Miłosz Bembinow (conductor). Text object and concept: Karol Bijata.$q$, $q$Kompozycja$q$, $q$Composition$q$, $q$https://nospr.org.pl/pl/kalendarz/festiwal-prawykonan-koncert-polichoralny$q$, false, true),
  (DATE '2027-03-20', $q$16:00$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Teatr Nowy, Trzecia Scena$q$, $q$Poznań$q$, $q$Polska$q$, $q$Reżyseria i opracowanie tekstu: Karol Bijata. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$, $q$Direction and text adaptation: Karol Bijata. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$, $q$Muzyka: Alina Dzięcioł, Przemysław Śledź$q$, $q$Music: Alina Dzięcioł, Przemysław Śledź$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, false, true),
  (DATE '2027-03-21', $q$16:00$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Marilyn Monroe (plays Chekhov tonight)$q$, $q$Teatr Nowy, Trzecia Scena$q$, $q$Poznań$q$, $q$Polska$q$, $q$Reżyseria i opracowanie tekstu: Karol Bijata. Obsada: Agnieszka Różańska, Przemysław Śledź oraz Bartosz Włodarczyk (gościnnie na wideo).$q$, $q$Direction and text adaptation: Karol Bijata. Cast: Agnieszka Różańska, Przemysław Śledź and Bartosz Włodarczyk (guest, on video).$q$, $q$Muzyka: Alina Dzięcioł, Przemysław Śledź$q$, $q$Music: Alina Dzięcioł, Przemysław Śledź$q$, $q$https://teatrnowy.pl/spektakle/marilyn-monroe-plays-chekhov-tonight/$q$, false, true)
) AS v(event_date, event_time, title_pl, title_en, venue, city, country, description_pl, description_en, role_pl, role_en, link, archived, published)
WHERE NOT EXISTS (SELECT 1 FROM events e WHERE e.event_date = v.event_date AND e.title_pl = v.title_pl AND coalesce(e.event_time, '') = coalesce(v.event_time, ''));
