import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { SectionHead, Empty, Reveal } from "@/components/site/Reveal";
import type { Content } from "@/lib/queries";
import { AddEventButton, EventCalendar, EventLinks } from "@/components/site/EventCalendar";
import { archiveByYear, formatEventDate, todayKey, upcomingEvents } from "@/lib/event-calendar";

export const Route = createFileRoute("/$lang/events")({
  head: ({ params, matches }) => seo({ params, matches }, "/events", params.lang === "en" ? "Events" : "Wydarzenia",
    params.lang === "en" ? "Concerts, premieres and events featuring music by Alina Dzięcioł." : "Koncerty, prawykonania i wydarzenia z muzyką Aliny Dzięcioł."),
  component: Events,
});

function EventRow({ e, lang, as: Title = "h3" }: { e: Content["events"][number]; lang: "pl" | "en"; as?: "h3" | "h4" }) {
  const date = new Date(e.event_date + "T12:00:00");
  return (
    <li className="border-b">
      <Reveal className="grid grid-cols-12 gap-6 py-10">
        <div className="col-span-12 md:col-span-2">
          <time dateTime={e.event_date} aria-label={formatEventDate(e.event_date, e.event_time, lang)} className="block">
            <span aria-hidden className="block font-display text-6xl leading-none">{date.getDate()}</span>
            <span aria-hidden className="label mt-2 block">{date.toLocaleDateString(lang === "en" ? "en-GB" : "pl-PL", { month: "long", year: "numeric" })}</span>
            {e.event_time && <span aria-hidden className="mt-1 block font-mono text-sm text-burgundy-light">{e.event_time}</span>}
          </time>
        </div>
        <div className="col-span-12 md:col-span-6">
          <Title className="font-display text-3xl md:text-4xl">{tr(e, "title", lang)}</Title>
          <p className="label mt-2">{[e.venue, e.city, e.country].filter(Boolean).join(" · ")}</p>
          {tr(e, "role", lang) && <p className="mt-3 text-burgundy-light">{tr(e, "role", lang)}</p>}
          {tr(e, "description", lang) && <p className="mt-3 text-muted-foreground">{tr(e, "description", lang)}</p>}
          <EventLinks e={e} lang={lang} organizerLabel="host" className="mt-2" />
        </div>
        {e.poster_url && <img src={e.poster_url} alt="" loading="lazy" className="col-span-12 aspect-[3/4] w-full object-cover md:col-span-3 md:col-start-10" />}
      </Reveal>
    </li>
  );
}

function Events() {
  const { lang, d, c } = useSite();
  const today = todayKey();
  const upcoming = upcomingEvents(c.events, today);
  const archive = archiveByYear(c.events, today);
  // The month grid is a tablet and desktop view: it is in the first HTML (hidden by CSS on phones) and leaves the page on phones.
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <SectionHead as="h1" title={d.nav.events} />
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-4 border-b pb-4">
        <h2 className="label text-burgundy-light">{d.upcomingShort}</h2>
        <AddEventButton lang={lang} />
      </div>
      {upcoming.length
        ? <ul>{upcoming.map((e) => <EventRow key={e.id} e={e} lang={lang} />)}</ul>
        : <p className="border-b py-10 text-muted-foreground">{d.noEvents}</p>}
      {wide && <div className="mt-24 hidden md:block"><EventCalendar events={c.events} lang={lang} /></div>}
      <div className="mt-28"><SectionHead title={d.archive} /></div>
      {archive.length ? archive.map((g) => (
        <section key={g.year} aria-labelledby={`archive-${g.year}`} className="mt-14 first-of-type:mt-0">
          <h3 id={`archive-${g.year}`} className="border-b pb-3 font-mono text-sm text-burgundy-light">{g.year}</h3>
          <ul>{g.items.map((e) => <EventRow key={e.id} e={e} lang={lang} as="h4" />)}</ul>
        </section>
      )) : <Empty text={d.noArchive} />}
    </section>
  );
}
