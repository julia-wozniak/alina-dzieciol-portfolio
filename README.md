# Alina Dzięcioł, portfolio

Static site in Polish (`/`) and English (`/en/`).

- `data/content.json`: all content (works, recordings, events, reviews, settings).
- `tools/build-site.mjs`: generates every page into `site/` from the data. No dependencies.
- `tools/build-data.mjs`: rebuilds `data/content.json` from `live-content-2026-12-13.json` and `content-dec-2026.sql` (needs `npm install`).
- `site/`: the published site. `site.css` and `site.js` are hand-written; `scrollcraft.*` is the scroll engine.

Build: `node tools/build-site.mjs`. Events are split into upcoming and past by the build date, so every deploy refreshes them.

Vercel runs that build on each push to `main` and serves `site/` (see `vercel.json`).
