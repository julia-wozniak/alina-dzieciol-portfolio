export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function monthDays(year: number, month: number): Array<Date | null> {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const size = Math.ceil((offset + count) / 7) * 7;
  return Array.from({ length: size }, (_, index) =>
    index < offset || index >= offset + count ? null : new Date(year, month, index - offset + 1),
  );
}
type Lang = "pl" | "en";
type Dated = { event_date: string; archived?: boolean | null };

/** Today's day key in Poland, so the server and every visitor agree on what is upcoming and what is past. */
export function todayKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** "28 listopada 2026, 19:00" / "28 November 2026, 19:00"; the time is left out when there is none. */
export function formatEventDate(date: string, time: string | null | undefined, lang: Lang): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  const day = new Intl.DateTimeFormat(lang === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(parsed);
  const t = (time ?? "").trim();
  return t ? `${day}, ${t}` : day;
}

/** An event is past once its date is before today; `archived` only keeps it out of upcoming lists. */
export const isPastEvent = (e: Dated, today: string): boolean => e.event_date < today;
export const isUpcomingEvent = (e: Dated, today: string): boolean => !e.archived && e.event_date >= today;

const byDateAsc = (a: Dated, b: Dated) => a.event_date.localeCompare(b.event_date);
const byDateDesc = (a: Dated, b: Dated) => b.event_date.localeCompare(a.event_date);

/** Upcoming events, soonest first. */
export function upcomingEvents<T extends Dated>(events: readonly T[], today: string): T[] {
  return events.filter((e) => isUpcomingEvent(e, today)).sort(byDateAsc);
}

/** Past events grouped by year, newest year and newest event first. */
export function archiveByYear<T extends Dated>(events: readonly T[], today: string): { year: string; items: T[] }[] {
  const groups: { year: string; items: T[] }[] = [];
  for (const e of events.filter((x) => isPastEvent(x, today)).sort(byDateDesc)) {
    const year = e.event_date.slice(0, 4);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.items.push(e);
    else groups.push({ year, items: [e] });
  }
  return groups;
}

/** Home page teaser: the next events, or the most recent past ones when nothing is coming up. */
export function homeEvents<T extends Dated>(events: readonly T[], today: string, limit = 3): { kind: "upcoming" | "recent"; items: T[] } {
  const upcoming = upcomingEvents(events, today).slice(0, limit);
  if (upcoming.length) return { kind: "upcoming", items: upcoming };
  return { kind: "recent", items: events.filter((e) => isPastEvent(e, today)).sort(byDateDesc).slice(0, limit) };
}

/** Month the calendar opens on: the next upcoming event, else the latest past one, else the current month. */
export function initialCalendarMonth(events: readonly Dated[], today: string): Date {
  const next = events.filter((e) => isUpcomingEvent(e, today)).sort(byDateAsc)[0];
  const last = events.filter((e) => isPastEvent(e, today)).sort(byDateDesc)[0];
  const key = (next ?? last)?.event_date ?? today;
  return new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1);
}

/** Returns the link only when it is a complete http(s) address, so a mistyped link can never break a page. */
export function httpUrl(value: string | null | undefined): URL | null {
  const v = (value ?? "").trim();
  if (!v) return null;
  try {
    const url = new URL(v);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
