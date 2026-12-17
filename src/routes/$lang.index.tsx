import { createFileRoute, Link } from "@tanstack/react-router";
import { useSite, seo, siteInfo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { Reveal, Empty } from "@/components/site/Reveal";
import { Embed, AudioPlayer } from "@/components/site/Players";
import { Prelude, Intro, ScorePeak, Coda, Tempo } from "@/components/site/HomeActs";
import { AmbientVideo } from "@/components/site/AmbientVideo";
import { AMBIENT_VIDEO_ENABLED } from "@/lib/media-config";
import { Backdrop } from "@/components/site/Backdrop";
import { studio, standStage } from "@/lib/photos";
import { newestWorksFirst } from "@/lib/work-order";
import { homeRecordings } from "@/lib/home-recordings";
import { EventLinks } from "@/components/site/EventCalendar";
import { formatEventDate, homeEvents, httpUrl, todayKey } from "@/lib/event-calendar";

export const Route = createFileRoute("/$lang/")({
  head: ({ params, matches }) => {
    const { base, settings } = siteInfo(matches);
    const en = params.lang === "en";
    const fallback = en
      ? "Alina Dzięcioł (Dzieciol), composer of contemporary classical and electronic music."
      : "Alina Dzięcioł (Dzieciol), kompozytorka współczesnej muzyki klasycznej i elektronicznej.";
    const description = (en ? settings?.seo_description_en : settings?.seo_description_pl)?.trim() || fallback;
    const sameAs = [settings?.youtube, settings?.instagram, settings?.spotify, settings?.soundcloud, settings?.facebook]
      .map((u) => httpUrl(u)?.toString()).filter((u): u is string => Boolean(u));
    return {
      ...seo({ params, matches }, "", en ? "Composer" : "Kompozytorka", description),
      scripts: [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Person", name: "Alina Dzięcioł", alternateName: "Alina Dzieciol",
        jobTitle: ["Composer", "Music Teacher"],
        url: `${base}/${en ? "en" : "pl"}`,
        alumniOf: ["Uniwersytet Muzyczny Fryderyka Chopina", "Akademia Muzyczna im. Karola Lipińskiego we Wrocławiu"],
        award: ["Grand Prize, 9th Krzysztof Penderecki International Competition for Young Composers (2026)"],
        ...(sameAs.length ? { sameAs } : {}),
      }) }],
    };
  },
  component: Home,
});

function ActHead({ tempo, title, id, still }: { tempo: string; title: string; id: string; still?: boolean }) {
  const head = (
    <>
      <Tempo>{tempo}</Tempo>
      <h2 id={id} className="mt-4 pb-[0.12em] font-display text-5xl leading-[1.15] md:text-7xl">{title}</h2>
    </>
  );
  return still ? <div className="mb-8 md:mb-10">{head}</div> : <Reveal className="mb-8 md:mb-10">{head}</Reveal>;
}

const wrap = "mx-auto max-w-[1400px] px-6 md:px-10";

function Home() {
  const { lang, d, c } = useSite();
  const s = c.settings;
  const teaser = homeEvents(c.events, todayKey());
  const orderedWorks = newestWorksFirst(c.works);
  const featured = orderedWorks.filter((w) => w.featured).slice(0, 4);
  const works = featured.length ? featured : orderedWorks.slice(0, 4);
  const recs = homeRecordings(c.recordings);
  const recorded = new Set(c.recordings.map((r) => r.work_id).filter(Boolean));
  const highlights = c.awards.filter((a) => a.highlight).slice(0, 4);

  return (
    <>
      <Prelude lang={lang} settings={s} />
      <Intro lang={lang} settings={s} />
      <ScorePeak lang={lang} />

      {/* SELECTED WORKS */}
      <section id="cantabile" aria-labelledby="cantabile-h" className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <Reveal variant="wipe" className="h-full">
            <Backdrop photo={studio} sizes="100vw" className="object-[60%_50%] opacity-[0.22]" />
          </Reveal>
          <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-background/20" />
          <div className="absolute inset-0 bg-linear-to-b from-background via-transparent to-background" />
        </div>
        <div className={wrap + " pb-16 pt-16 md:pb-20 md:pt-24"}>
        <ActHead tempo="Cantabile" title={d.selectedWorks} id="cantabile-h" />
        <ul className="border-t">
          {works.map((w, i) => (
            <li key={w.id} className="border-b">
              <Reveal delay={i * 90}>
                <Link to="/$lang/works/$slug" params={{ lang, slug: w.slug }} className="row relative grid grid-cols-12 items-baseline gap-x-4 gap-y-2 py-7 md:py-9">
                  <span className="col-span-12 font-mono text-sm text-burgundy-light md:col-span-1">{w.year ?? ""}</span>
                  <span className="row-title col-span-12 font-display text-[2.6rem] leading-none md:col-span-6 md:text-6xl">{w.title}</span>
                  <span className="label col-span-12 flex flex-wrap gap-x-4 gap-y-1 md:col-span-4 md:col-start-9">
                    <span>{tr(w, "forces", lang)}</span>
                    {recorded.has(w.id) && <span className="text-burgundy-light">{d.hasRecording}</span>}
                  </span>
                  <span aria-hidden className="row-line absolute inset-x-0 -bottom-px h-px bg-[var(--burgundy-light)]" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <Link to="/$lang/works" params={{ lang }} className="link-action mt-5">{d.viewAll} →</Link>
        </div>
      </section>

      {/* RECORDINGS */}
      <section id="notturno" aria-labelledby="notturno-h">
        <Reveal variant="fade" className="relative isolate overflow-hidden bg-night">
          {AMBIENT_VIDEO_ENABLED && (
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
              <Reveal variant="drop" delay={400} className="h-full">
                <AmbientVideo className="opacity-[0.48]" />
              </Reveal>
              <div className="absolute inset-0 bg-linear-to-b from-night via-transparent to-night" />
              <div className="absolute inset-0 bg-linear-to-r from-night via-night/55 to-transparent" />
            </div>
          )}
          <div aria-hidden className={"pointer-events-none absolute inset-0 -z-10" + (AMBIENT_VIDEO_ENABLED ? " md:hidden" : "")}>
            <Reveal variant="drop" delay={500} className="h-full">
              <Backdrop photo={standStage} sizes="100vw" className="object-[50%_42%] opacity-45" />
            </Reveal>
            <div className="absolute inset-0 bg-linear-to-b from-night via-night/40 to-night" />
          </div>
          <div className={wrap + " py-16 md:py-24"}>
            <ActHead tempo="Notturno" title={d.recordings} id="notturno-h" still />
            {recs.length === 0 ? <Empty text={d.noRecordings} /> : (
              <div data-testid="recording-strip" role="region" aria-label={d.recordings} tabIndex={0}
                className="flex snap-x snap-proximity gap-6 overflow-x-auto overscroll-x-contain pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy-light">
                {recs.map((r) => {
                  const forces = tr(c.works.find((w) => w.id === r.work_id), "forces", lang);
                  return (
                    <div key={r.id} className="w-[calc((100%_-_3rem)/3)] min-w-[260px] shrink-0 snap-start">
                      {r.file_url ? <AudioPlayer src={r.file_url} title={r.title} performers={r.performers} /> : <Embed url={r.embed_url} title={r.title} lang={lang} />}
                      {!r.file_url && <div className="mt-4 font-display text-2xl">{r.title}</div>}
                      {forces && <div className="label mt-2">{forces}</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* ACHIEVEMENTS */}
      <section id="maestoso" aria-labelledby="maestoso-h" className="bg-card">
        <div className={wrap + " py-16 md:py-20"}>
          <ActHead tempo="Maestoso" title={d.achievements} id="maestoso-h" />
          <div className="grid gap-px bg-border md:grid-cols-2">
            {highlights.map((a, i) => (
              <div key={a.id} className="bg-card p-8 md:p-12">
                <Reveal variant="stamp" delay={i * 160}>
                  <div className="font-display text-5xl leading-tight text-burgundy-light md:text-7xl">{a.year}</div>
                </Reveal>
                <Reveal delay={i * 160 + 200}>
                  <div className="mt-6 text-xl">{tr(a, "title", lang)}</div>
                  <p className="mt-2 text-muted-foreground">{tr(a, "description", lang)}</p>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS */}
      <section id="allegretto" aria-labelledby="allegretto-h" className={wrap + " pt-16 md:pt-20"}>
        <ActHead tempo="Allegretto" title={d.eventsAct} id="allegretto-h" />
        {teaser.items.length > 0 ? (
          <Reveal>
            <h3 className="label">{teaser.kind === "upcoming" ? d.comingUp : d.recently}</h3>
            <ul className="mt-5 divide-y border-t">
              {teaser.items.map((e) => (
                <li key={e.id} className="grid gap-3 py-6 md:grid-cols-[14rem_1fr]">
                  <time dateTime={e.event_date} className="font-mono text-sm text-burgundy-light">{formatEventDate(e.event_date, e.event_time, lang)}</time>
                  <div>
                    <div className="font-display text-3xl">{tr(e, "title", lang)}</div>
                    <p className="mt-2 text-sm text-muted-foreground">{[e.venue, e.city, e.country].filter(Boolean).join(" · ")}</p>
                    {tr(e, "role", lang) && <p className="mt-2 text-burgundy-light">{tr(e, "role", lang)}</p>}
                    <EventLinks e={e} lang={lang} className="mt-1" />
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : <Empty text={d.noEvents} />}
        <Link to="/$lang/events" params={{ lang }} className="link-action mt-5">{d.allEvents} →</Link>
      </section>

      <Coda lang={lang} settings={s} />
    </>
  );
}
