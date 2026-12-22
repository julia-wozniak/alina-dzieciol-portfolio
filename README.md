# Alina Dzięcioł, portfolio

![Alina Dzięcioł portfolio homepage](docs/preview.webp)

Portfolio website of Alina Dzięcioł, a Polish contemporary composer:
https://alina-dzieciol-portfolio.vercel.app

A static site in Polish (`/`) and English (`/en/`), written by hand in HTML,
CSS and JavaScript with no framework. All content comes from Alina's own
materials.

## What is on the site

- **Home:** introduction, selected awards, press reviews, recordings you can
  play on the page, a radio programme, theatre work, upcoming events and an
  invitation to get in touch. A side index jumps between the sections.
- **Works** (`/works/`): the full catalogue of 48 works, newest first, with
  search and filters by genre and by recording. Works with a description or
  recording open their own page.
- **About**, **Events** (upcoming and past, split at build time) and
  **Contact**, with a form where visitors choose a subject (festival invitation,
  commission, collaboration with performers, other).
- **Sound on:** optional sound for the staff lines in the hero. Pitch follows
  the pointer's height in quarter-tone steps and stereo position follows its
  x. It loads only after the visitor turns it on.
- Visitors who prefer reduced motion get a calm, static version.

## How it is built

- `data/content.json`: all content (works, recordings, events, awards, reviews,
  theatre, settings).
- `tools/build-site.mjs`: generates every page into `site/` from the data. No
  dependencies.
- `tools/build-data.mjs`: rebuilds `data/content.json` from the 2026-12-13
  snapshot of the old database (`live-content-2026-12-13.json`) plus Alina's
  December updates (`content-dec-2026.sql`, `content-dec-2026-b.sql`), run in
  an in-memory Postgres (PGlite). Nothing is retyped by hand. Needs
  `npm install`.
- `tools/snap-pages.mjs`: full-page screenshots of inner pages at desktop and
  phone size, with a console-error check.
- `site/`: the published site. `site.css`, `site.js` and `sound.js` are
  hand-written; `scrollcraft.*` is the scroll engine.

The contact form posts from the browser to [Web3Forms](https://web3forms.com).
Without an access key it says the form is not active yet and points to email.

## Build and deploy

```sh
node tools/build-site.mjs   # writes site/
npm install && npm run data # only when the content sources change
```

Vercel runs the build on each push to `main` and serves `site/` (see
`vercel.json`). Events are split into upcoming and past by the build date, so
every deploy refreshes them.
