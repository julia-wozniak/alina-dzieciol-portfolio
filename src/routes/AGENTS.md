# src/routes

- A 12-column grid whose gap is larger than `gap-6` applies its columns from `md` up (`grid gap-y-* md:grid-cols-12 md:gap-*`), because eleven wide gaps exceed a phone's width.
- Each public page has exactly one h1; list pages get it from `SectionHead as="h1"`, further sections stay h2.
- The month grid `EventCalendar` renders only on the events page from `md` up (unmounted on phones); the home page shows the `homeEvents` teaser, and event lists come from `upcomingEvents` / `archiveByYear` in `src/lib/event-calendar.ts`, so every list shares one past/upcoming rule.
