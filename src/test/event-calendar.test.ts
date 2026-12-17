import { describe, expect, it } from "vitest";
import { archiveByYear, dateKey, formatEventDate, homeEvents, upcomingEvents, httpUrl, initialCalendarMonth, monthDays, todayKey } from "@/lib/event-calendar";

describe("Event calendar dates", () => {
  it("places dates in Monday-first columns", () => {
    const days = monthDays(2026, 10);
    expect(days.slice(0, 6)).toEqual([null, null, null, null, null, null]);
    const first = days[6];
    expect(first && dateKey(first)).toBe("2026-11-01");
    expect(days.filter(Boolean)).toHaveLength(30);
  });
  it("includes leap day and preserves the event's local date key", () => {
    const dates = monthDays(2028, 1).filter((d): d is Date => d !== null);
    expect(dates).toHaveLength(29);
    expect(dateKey(new Date(2028, 1, 29))).toBe("2028-02-29");
  });
});

describe("Event date text", () => {
  it("formats the date and time in Polish and English", () => {
    expect(formatEventDate("2026-11-28", "19:00", "pl")).toBe("28 listopada 2026, 19:00");
    expect(formatEventDate("2026-11-28", "19:00", "en")).toBe("28 November 2026, 19:00");
  });
  it("leaves the time out when there is none", () => {
    expect(formatEventDate("2026-06-01", "", "pl")).toBe("1 czerwca 2026");
    expect(formatEventDate("2026-06-01", null, "en")).toBe("1 June 2026");
    expect(formatEventDate("2026-06-01", undefined, "pl")).toBe("1 czerwca 2026");
  });
  it("uses the Polish day, also late in the evening UTC", () => {
    expect(todayKey(new Date("2026-12-13T23:30:00Z"))).toBe("2026-12-14");
    expect(todayKey(new Date("2026-12-13T12:00:00Z"))).toBe("2026-12-13");
  });
});

describe("Home page events", () => {
  const ev = (id: string, event_date: string, archived = false) => ({ id, event_date, archived });
  const today = "2026-12-13";
  it("shows the next three upcoming events, soonest first, today included", () => {
    const list = [ev("d", "2027-03-01"), ev("a", "2026-12-13"), ev("old", "2026-11-01"), ev("c", "2027-02-01"), ev("b", "2027-01-01"), ev("hidden", "2026-12-20", true)];
    const picked = homeEvents(list, today);
    expect(picked.kind).toBe("upcoming");
    expect(picked.items.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
  it("falls back to the three most recent past events when nothing is upcoming", () => {
    const list = [ev("p1", "2026-06-28"), ev("p4", "2026-11-28"), ev("p2", "2026-10-16", true), ev("p3", "2026-11-27"), ev("hidden", "2027-01-01", true)];
    const picked = homeEvents(list, today);
    expect(picked.kind).toBe("recent");
    expect(picked.items.map((e) => e.id)).toEqual(["p4", "p3", "p2"]);
  });
  it("lists upcoming events soonest first and leaves out past and archived ones", () => {
    const list = [ev("b", "2027-03-01"), ev("past", "2026-11-28"), ev("a", "2026-12-20"), ev("hidden", "2027-01-01", true)];
    expect(upcomingEvents(list, today).map((e) => e.id)).toEqual(["a", "b"]);
  });
  it("groups the archive by year, newest year and newest event first", () => {
    const list = [ev("o", "2025-04-27"), ev("n1", "2026-06-28"), ev("future", "2027-02-10"), ev("n2", "2026-11-28", true)];
    expect(archiveByYear(list, today).map((g) => [g.year, g.items.map((e) => e.id)])).toEqual([["2026", ["n2", "n1"]], ["2025", ["o"]]]);
  });
  it("opens the calendar on the next event, else the latest past one, else this month", () => {
    const month = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}`;
    expect(month(initialCalendarMonth([ev("p", "2026-11-28"), ev("n", "2027-02-10"), ev("m", "2027-05-01")], today))).toBe("2027-2");
    expect(month(initialCalendarMonth([ev("p", "2026-06-28"), ev("q", "2026-11-28")], today))).toBe("2026-11");
    expect(month(initialCalendarMonth([], today))).toBe("2026-12");
  });
});

describe("Event links", () => {
  it("accepts only complete http(s) addresses", () => {
    expect(httpUrl("https://example.com/bilety")?.hostname).toBe("example.com");
    expect(httpUrl("http://example.com")).not.toBeNull();
    expect(httpUrl("example.com/bilety")).toBeNull();
    expect(httpUrl("javascript:alert(1)")).toBeNull();
    expect(httpUrl("")).toBeNull();
    expect(httpUrl(null)).toBeNull();
  });
});
