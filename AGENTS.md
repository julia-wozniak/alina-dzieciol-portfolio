<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Public pages live under `/$lang/*` (pl|en); bilingual content uses `<field>_pl` / `<field>_en` columns read via `tr()` — keeps both languages independent per CMS field.
- All public content loads in one server fn (`getPublicContent`, publishable key, published rows only) cached as `contentQuery` — dataset is small, one request keeps SSR simple.
- Admin CRUD is config-driven (`src/lib/admin-config.ts` + `admin.$table.tsx`); add a table by adding config, not a new page.
- Media uploads go to the private `media` bucket and store a 10-year signed URL (public buckets are blocked in this workspace).
- Admin = only the account whose email equals `app_config.admin_email` (service-role-only table, DB trigger + `sync_admin_role()`); no public sign-up, accounts are created by invitation only — a single owner-run site must not let strangers register or become admin.
- Contact form submissions go through the `notifyContact` server function (`src/lib/notify-contact.functions.ts`): it stores the message, then emails the owner best-effort; a failed or unconfigured notification must never fail the submission, and the email is built by the pure `buildContactEmail` so it stays testable.
- Private owner values (e.g. the notification address) live in `app_config`, reached only by the service role or admin-only security definer RPCs, never in `site_settings`, which is publicly readable.
- Admin unread-message counts use `unreadMessagesQuery` under the `admin` query key so inbox changes refresh every badge.
- The public monthly event calendar reads the same published event rows as the agenda; event creation stays in the protected CMS to avoid duplicate data or anonymous edits.
- Event dates: "today" comes from `todayKey()` (Poland time) and past/upcoming, the home teaser, the calendar start month, date text and link checks all come from the pure helpers in `src/lib/event-calendar.ts`; past = date before today, `archived` only hides an event from upcoming lists and is not editable in the form, so server and browser never disagree.
- Admin form extras are declared on the field in `admin-config.ts` (`time`/`url` types, `suggestions`, `initial`, `english` for the collapsed English section); event-only UI (duplicate, upcoming/past split) lives in `admin.$table.tsx`.
- Public work lists use the shared work-order helper before filtering or limiting results to keep catalogue and home-page ordering consistent without changing CMS data.
- Home recording selection uses `homeRecordings` with CMS order and featured flags, so its display limit stays testable without hard-coded video links.
- Home-page scroll effects use `useScrollProgress` (writes `--p` on the section) plus CSS `calc()` in `src/styles.css`, animating only transform, opacity and clip-path; no animation library, so motion stays cheap and reduced-motion can pin `--p` to the finished state.
- Home-page acts and their ids live in `src/lib/home-sections.ts`; the side index and the page read the same list so markers never drift from sections.
- The hero 3D score (`Notation3D.tsx`: curved staves with instanced computer-engraved notation revealed by scale and opacity with hero scroll) is procedural three.js loaded via `React.lazy` in `HomeActs.tsx` only on desktop with motion allowed, after the load event when idle and a WebGL check; never import three/fiber/drei from an SSR-reachable module, and light it with local Lightformers (no CDN environment presets) so a failed fetch cannot blank it.
- The hero name must stay legible over the 3D score: `.hero-3d` in `src/styles.css` masks the plane behind the name (tied to `--fs`) and `FRONT` in `Notation3D.tsx` thins the nearest stave; keep both in step with hero layout changes.
- The score act scroll window lives in two places that must match: section height and `useScrollProgress` range in `ScorePeak`, and `--qs`/`--qr` on `.peak` in `src/styles.css`.
- YouTube links render through `YouTubeFacade` via `Embed` (thumbnail first, player only after a click); other providers keep their iframe.
- Imagery is contemporary only (computer-engraved notation, modern studio; no handwriting, pencil manuscripts or vintage props), in photos, 3D and code naming alike, per owner feedback.
- Decorative photos are local responsive webp pairs declared in `src/lib/photos.ts` and rendered through `Backdrop` (lazy, empty alt, aria-hidden); reveal them with `Reveal` clip-path variants so photo layers follow the same motion rules.
- Scroll values needed outside CSS come from the `value` ref option of `useScrollProgress`, so WebGL and CSS read one measurement.
- Ambient video (`AmbientVideo.tsx`) is desktop-only and never mounted on phones or under reduced motion (poster only); it plays in view, is never scroll-scrubbed, and hides its loop seam by fading to the poster, so the page keeps two scrub acts and phones save data.
- Optional generated media is switched on by flags in `src/lib/media-config.ts`; components render the media layer only when the flag is true, so missing files never produce broken requests.
- No hard-coded domain: absolute URLs come from `resolveBaseUrl` (`SITE_URL` env, else request origin), passed to `head()` as content `siteUrl` via `seo()`, so a new domain needs no code change.
