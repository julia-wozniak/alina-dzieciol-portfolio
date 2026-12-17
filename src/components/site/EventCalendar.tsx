import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dateKey, formatEventDate, httpUrl, initialCalendarMonth, monthDays, todayKey } from "@/lib/event-calendar";
import { tr, type Lang } from "@/lib/i18n";
import type { Content } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";

// Client-only: false until the signed-in user is confirmed as admin, so visitors never see admin controls.
function useIsAdmin(): boolean {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let live = true;
    const check = async (userId: string | undefined) => {
      if (!userId) { if (live) setIsAdmin(false); return; }
      const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (live) setIsAdmin(data === true);
    };
    void supabase.auth.getSession().then(({ data }) => check(data.session?.user.id));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => { setTimeout(() => void check(session?.user.id), 0); });
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return isAdmin;
}

/** Ticket and organizer links of one event; mistyped links are left out instead of breaking the page. */
export function EventLinks({ e, lang, organizerLabel, className = "" }: { e: Content["events"][number]; lang: Lang; organizerLabel?: "host"; className?: string }) {
  const tickets = httpUrl(e.ticket_url);
  const organizer = httpUrl(e.link);
  if (!tickets && !organizer) return null;
  return (
    <p className={"flex flex-wrap gap-x-6 " + className}>
      {tickets && <a href={tickets.href} target="_blank" rel="noreferrer" className="link-action">{lang === "pl" ? "Bilety" : "Tickets"} ↗</a>}
      {organizer && <a href={organizer.href} target="_blank" rel="noreferrer" className="link-action">{organizerLabel === "host" ? organizer.hostname : lang === "pl" ? "Strona wydarzenia" : "Event website"} ↗</a>}
    </p>
  );
}

/** "Add event" shortcut into the CMS, rendered only for the signed-in admin. */
export function AddEventButton({ lang }: { lang: Lang }) {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;
  return <Button variant="outline" className="min-h-11" asChild><Link to="/admin/$table" params={{ table: "events" }} search={{ new: true }}><Plus />{lang === "pl" ? "Dodaj wydarzenie" : "Add event"}</Link></Button>;
}

/** Month grid; a secondary view for tablet and desktop widths, the page decides where it renders. */
export function EventCalendar({ events, lang, initialMonth }: { events: Content["events"]; lang: Lang; initialMonth?: Date }) {
  const today = todayKey();
  const [month, setMonth] = useState(() => initialMonth ?? initialCalendarMonth(events, today));
  const [selected, setSelected] = useState<string | null>(null);
  const locale = lang === "pl" ? "pl-PL" : "en-GB";
  const days = monthDays(month.getFullYear(), month.getMonth());
  const monthPrefix = dateKey(month).slice(0, 7);
  const list = events.filter((e) => selected ? e.event_date === selected : e.event_date.startsWith(monthPrefix))
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const weekdays = lang === "pl" ? ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Nd"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const shift = (offset: number) => { setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1)); setSelected(null); };

  return (
    <section aria-label={lang === "pl" ? "Kalendarz wydarzeń" : "Events calendar"}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <h2 className="font-display text-3xl capitalize md:text-4xl" aria-live="polite">
          {month.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => shift(-1)} title={lang === "pl" ? "Poprzedni miesiąc" : "Previous month"} aria-label={lang === "pl" ? "Poprzedni miesiąc" : "Previous month"}><ChevronLeft /></Button>
          <Button variant="outline" className="h-11" onClick={() => { setMonth(new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1)); setSelected(null); }}>{lang === "pl" ? "Dzisiaj" : "Today"}</Button>
          <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => shift(1)} title={lang === "pl" ? "Następny miesiąc" : "Next month"} aria-label={lang === "pl" ? "Następny miesiąc" : "Next month"}><ChevronRight /></Button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b">
        {weekdays.map((day) => <div key={day} className="py-4 text-center font-mono text-xs text-muted-foreground">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 border-l border-t">
        {days.map((day, index) => {
          if (!day) return <div key={index} className="min-h-16 border-b border-r bg-card/30 md:min-h-28" />;
          const key = dateKey(day);
          const rows = events.filter((e) => e.event_date === key);
          const active = selected === key;
          return (
            <Button key={key} variant="ghost" aria-pressed={active} onClick={() => setSelected(active ? null : key)}
              aria-label={`${day.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}, ${lang === "pl" ? "wydarzenia" : "events"}: ${rows.length}`}
              className={`h-auto min-h-16 min-w-0 flex-col items-start justify-start gap-2 whitespace-normal border-b border-r p-2 md:min-h-28 md:p-4 ${active ? "bg-accent" : ""}`}>
              <span className="flex w-full flex-wrap items-center justify-between gap-1">
                <span className={`font-mono text-xs ${key === today ? "border-b border-foreground font-bold" : "text-muted-foreground"}`}>{day.getDate()}</span>
                {rows.length > 1 && <span className="font-mono text-xs font-bold text-burgundy-light">{rows.length}</span>}
              </span>
              {rows.map((event) => (
                <span key={event.id} className="block w-full min-w-0 border-l-2 border-burgundy-light pl-1 text-left text-xs leading-snug [overflow-wrap:anywhere] md:pl-2">
                  {tr(event, "title", lang)}
                  {event.city && <span className="mt-1 block text-muted-foreground">{event.city}</span>}
                </span>
              ))}
            </Button>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h3 className="label">{selected ? formatEventDate(selected, null, lang) : lang === "pl" ? "Wydarzenia w tym miesiącu" : "Events this month"}</h3>
      </div>
      {list.length === 0 ? <p className="mt-6 text-muted-foreground">{lang === "pl" ? "Brak wydarzeń w wybranym terminie." : "No events for this period."}</p> : (
        <ul className="mt-5 divide-y border-t">
          {list.map((e) => <li key={e.id} className="grid gap-3 py-6 md:grid-cols-[14rem_1fr]">
            <time dateTime={e.event_date} className="font-mono text-sm text-burgundy-light">{formatEventDate(e.event_date, e.event_time, lang)}</time>
            <div>
              <h4 className="font-display text-3xl">{tr(e, "title", lang)}</h4>
              <p className="mt-2 text-sm text-muted-foreground">{[e.venue, e.city, e.country].filter(Boolean).join(" · ")}</p>
              {tr(e, "role", lang) && <p className="mt-2 text-burgundy-light">{tr(e, "role", lang)}</p>}
              {tr(e, "description", lang) && <p className="mt-3 text-muted-foreground">{tr(e, "description", lang)}</p>}
              <EventLinks e={e} lang={lang} className="mt-1" />
            </div>
          </li>)}
        </ul>
      )}
    </section>
  );
}