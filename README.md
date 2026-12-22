# The Hytale Server List

A complete, production-ready Hytale server directory built with **Next.js 16 (App Router)**, **Supabase** (Postgres, Auth, Storage, Row Level Security) and **Tailwind CSS v4 + DaisyUI 5**.

It combines the best of both reference directories — ranked server listings, voting, reviews, gamemodes/tags, countries, versions, a blog, a media/brand kit, advanced search, server-owner tooling and an HTTP vote-rewards (pull/claim) API — into one original, admin-curated site. There is **no demo mode or hardcoded fallback data**: every listing, vote, review, article, media asset and user lives in Supabase.

---

## Quick start (local)

Requirements: Node.js 20.9+ (tested on Node 24), Docker Desktop (running), and the Supabase CLI. The `npm run db:*` scripts call the bare `supabase` binary, so install the CLI globally and make sure it is on your `PATH` (`npm i -g supabase`). If you prefer not to install it globally, run the equivalent `npx --yes supabase ...` commands manually instead of `npm run db:*`.

```bash
# 1. Install dependencies
npm install

# 2. Start the local Supabase stack (config uses ports 553xx to avoid clashes)
npm run db:start

# 3. Read the generated keys/URLs
npm run db:status
```

Create `.env.local` (start from `.env.example`; it is gitignored) using the values printed by `supabase status`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY from `supabase status`>
SUPABASE_SECRET_KEY=<SECRET_KEY from `supabase status`>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Optional server-only network-address vote fingerprint pepper:
# VOTE_HASH_PEPPER=<long random secret>
```

> The project is already configured for local ports `55321` (API), `55322` (DB), `55323` (Studio), `55324` (Mailpit) and `55327` (Analytics). See `supabase/config.jsonc`.

`SUPABASE_SECRET_KEY` is required for trusted voting and the public `/api/v1` vote-rewards API. If it is missing, voting shows a friendly unavailable error and `/api/v1` returns `503` with a generic error. Never commit `.env` or `.env.local` or expose the secret key or `VOTE_HASH_PEPPER` to the browser.

Apply the schema and seed content (30 servers, ~2,800 votes, 120 reviews, 8 articles, 8 media assets, admin account):

```bash
npm run db:reset     # runs supabase/migrations/*.sql + supabase/seed.sql
npm run dev          # http://localhost:3000
```

### Seeded administrator

| Field | Value |
| --- | --- |
| Email | `admin@hytaleserverlist.gg` |
| Password | `Admin123!` |
| Username | `admin` |

Sign in at `/login` to open the admin dashboard at `/admin`. **This account is a local bootstrap only. Change its password immediately on any public deployment.** For a public project, either update the seeded account's email/password in Supabase Auth or register your own account with a real email, promote it to admin, and demote or remove the seeded account. Public registration always creates a regular `user` account.

### Local test inbox

Mailpit captures local email at `http://127.0.0.1:55324` (confirm the URL with `supabase status` → `MAILPIT_URL`). The checked-in `supabase/config.jsonc` disables email confirmations (`auth.email.enable_confirmations = false`), so registration signs in immediately. Password-reset emails appear in Mailpit; if you enable confirmations, those emails also appear there.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (browser + server clients) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase publishable key (`sb_publishable_...`) for browser + server clients; replaces the legacy anon key. |
| `SUPABASE_SECRET_KEY` | Yes for trusted voting + `/api/v1` (optional only if you do not use voting or the public API) | Server-only secret key (`sb_secret_...`) used by trusted voting/claim actions and the public `/api/v1` vote-rewards API to reach private vote records and `server_api_keys`; replaces the legacy service-role key. Never expose publicly. |
| `VOTE_HASH_PEPPER` | No (recommended for production) | Long random server-only secret used to HMAC network-address vote fingerprints. If absent, the secret key (or a local development fallback) is used. Never expose publicly. |
| `NEXT_PUBLIC_SITE_URL` | No (set for production) | Canonical public URL used in metadata, auth email redirects, sitemap/robots and API docs. Defaults to `http://localhost:3000`; use your public HTTPS origin in production. |

Missing core Supabase env vars raise a clear configuration error instead of silently falling back to fake data. A missing secret key disables trusted voting and the public API as described above; it does not fall back to an unsafe client-side write path. For migration compatibility, legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` env names are still accepted as fallbacks when the new names are not set.

### Client IP headers and trusted proxies

Vote cooldown enforcement fingerprints the client network address using an HMAC keyed by `VOTE_HASH_PEPPER` (with the secret key or a local development fallback if unset). The app derives the address from `x-real-ip` first, then the right-most hop in `x-forwarded-for`, then `"local"` if neither is present. These headers are trusted and **must be set or overwritten by a properly configured reverse proxy** before requests reach the Next.js server; the app does not verify whether a proxy is present. Directly exposing the Next.js server to clients that can spoof `x-real-ip` or `x-forwarded-for` lets them bypass the 24-hour per-network vote limit. Set `VOTE_HASH_PEPPER` to a long random server-only secret in production and never expose it to the browser.

---

## What is included

### Public directory

- **Home** (`/`) — portal hero, directory stats computed from current Supabase rows (status and player counts are admin-maintained listing snapshots), editor's spotlight, top-voted servers, top-rated & most-played sidebars, gamemode and country grids, how-to-join steps, latest articles, FAQ and CTA.
- **Server lists** — `/servers` (sortable, searchable, paginated, 15 per page), `/servers/players`, `/servers/latest`, `/servers/updated`, `/servers/random`, `/servers/list/[page]`, `/most-played-hytale-servers`. All `/servers/*` views share a tabbed directory; most-played ordering uses listed snapshot player counts.
- **Advanced search** (`/find`) — keyword search, multi-select gamemode/tag checkboxes, country, Hytale version, online/offline status and sort order. `/search` redirects here with the query preserved.
- **Server detail** (`/server/[slug]`) — wide **banner** + square **icon** (with branded fallbacks), tags, admin-maintained listing snapshots, Markdown description, optional YouTube gameplay embed, community reviews & rating breakdown, FAQ, top voters, connect card, share tools, similar servers, view tracking and an address-copy counter. `/server/[slug]/vote` handles 24-hour-cooldown voting.
- **Taxonomies** — `/gamemode`, `/gamemode/[slug]` (16 gamemodes), `/tags`, `/tag/[slug]` (gamemodes + feature tags), `/versions`, `/version/[slug]`, `/countries`, `/country/[slug]` (with friendly aliases like `/country/united-states-of-america`).
- **Blog** (`/blog`, `/blog/[slug]`) — category filters, pagination, featured article, Markdown + GFM rendering, related posts, JSON-LD. **Only administrators can author posts**, enforced by server actions and Postgres RLS.
- **Media kit** (`/media`) — admin-managed banners, icons, wallpapers and promo cards with type filters, preview lightbox, download tracking in Supabase and copy-link.
- **Info & resources** — `/about`, `/stats` (computed on request from current Supabase rows), `/help`, `/help/api`, `/votifier-setup` (HTTP vote-rewards setup guide; see the protocol note below), `/hosting` (plus `/servers/hosting` redirect), `/hytale`, `/partners`, `/your-server` (submission instructions; management is admin-only), `/legal`, `/privacy`, `/terms` and legacy redirects (`/privacy-policy`, `/terms-of-service`, `/download-votifier-for-hytale`, `/password-reset`, `/activation/resend`, `/server/add`, `/ticket/add`, `/blogs`).
- **SEO** — dynamic `sitemap.xml` and `robots.txt`, Open Graph/Twitter metadata, FAQ and Article JSON-LD, real 404 responses.

### Accounts & permissions

| Capability | Visitor | Member (Supabase Auth) | Admin |
| --- | --- | --- | --- |
| Browse, search, filter, read blog/media | ✅ | ✅ | ✅ |
| Vote (once / server / 24h) | ✅ | ✅ | ✅ |
| Save favourites | — | ✅ | ✅ |
| Write a review (one per server) | — | ✅ | ✅ |
| Edit own profile; delete and rewrite own review (no in-place review edit) | — | ✅ | ✅ |
| Manage servers (create/edit/delete, upload banner/icon) | — | — | ✅ |
| Author/edit/delete blog posts | — | — | ✅ |
| Manage media assets & Storage uploads | — | — | ✅ |
| Promote/demote users | — | — | ✅ |

Admin gating is layered: `src/proxy.ts` refreshes sessions and blocks unauthenticated access to `/admin` and `/manage`; admin layouts/pages/actions re-check the `profiles.role = 'admin'` value; and Postgres RLS blocks non-admin writes even if someone calls the Supabase REST API directly. Profile updates cannot change roles (`profiles_guard_role` trigger). Server API keys live in the private `server_api_keys` table, readable only by administrators and trusted server-side code; voting and claim operations run through service-role-only database functions rather than direct client writes to the private `votes` table.

### Admin dashboard (`/admin`)

- **Overview** — counts computed on request from published servers, monthly votes, reviews, articles, media and users, plus the top-server leaderboard and recent reviews.
- **Servers** — searchable table; create/edit form with banner & icon upload/URL fields, Markdown description, country, version, status, players, uptime, tags, social links, YouTube embed, publish/feature/sponsor flags, and the server's private API key displayed from `server_api_keys` with a copy button. The key is read-only in the UI; there is no one-click rotation button.
- **Blog** — article list; Markdown editor with **Write / Preview** tabs, cover upload, category, publish toggle, date, read time, required excerpt field with character counter, live word count and auto-estimated read time (when read time is left blank). Author is always the signed-in admin.
- **Media** — add/edit/delete assets; upload files to the `media` Supabase Storage bucket (admin-only RLS) or use site paths/URLs.
- **Users** — review registered accounts and promote/demote admins (you cannot demote yourself).

### Public vote-rewards API (HTTP pull/claim)

Base URL: `${NEXT_PUBLIC_SITE_URL}/api/v1` (also aliased at `/api`). Authenticated by the server's private API key passed as the `key` query parameter.

> **Protocol note:** this is an HTTP pull/claim vote-rewards API modeled on classic server-list claim workflows. It is **not** the standard Votifier/Votifier 2 push protocol; standard Votifier listeners cannot connect to it directly and need a small poller or bridge that calls the check endpoint, grants the reward, then calls the claim endpoint.

Server API keys are generated per server and stored in the private `server_api_keys` table; only administrators and trusted server-side code can read them. Admins see the key at **Admin → Servers → [server] → Server API key**. Server owners should ask the admin team for their key; keys are never exposed publicly. The API requires `SUPABASE_SECRET_KEY` on the server: if it is missing or unavailable, `/api/v1` returns `503` with `{ "error": "The public API is temporarily unavailable." }` and voting shows a friendly unavailable error. CORS is enabled.

| Purpose | Request |
| --- | --- |
| Check vote status | `GET /api/v1?object=votes&element=claim&key={key}&username={name}` → plain `0` none, `1` unclaimed, `2` claimed (add `format=json` or `identifier=...` for JSON) |
| Mark vote claimed | `POST /api/v1?action=post&object=votes&element=claim&key={key}&username={name}` (GET with `action=post` remains supported for compatibility) → plain `0` none, `1` claimed (add `format=json` or `identifier=...` for JSON) |
| Voters list | `GET /api/v1?object=servers&element=voters&key={key}&month=current|previous&format=json|html&limit=100` |
| Votes list | `GET /api/v1?object=servers&element=votes&key={key}&format=json|html&limit=100&nickname=...` |
| Server detail | `GET /api/v1?object=servers&element=detail&key={key}` |

Validation and response contract:

- `username` is trimmed, must be 2–32 characters, and is matched case-insensitively and exactly. `identifier` is an optional passthrough value up to 200 characters; when supplied, the response is JSON and echoes it. Invalid or missing parameters return `400`.
- Check and claim only consider votes from the last 24 hours. Claims are atomic and permanent: one unclaimed vote is consumed per successful claim, and older votes cannot be claimed.
- `month=current|previous` uses UTC calendar months; any other value returns `400`. `format=json|html` is honored by the voters and votes reporting lists (empty defaults to `json`); server detail always returns JSON (it accepts `format` empty, `json` or `html`, but `html` does not change the JSON response); on check/claim use `format=json` for JSON (otherwise responses are plain numeric text); invalid values return `400`.
- `limit` is a positive integer from 1 to 1,000 (default 100). Non-integer or sub-1 values return `400`; values above 1,000 are clamped to 1,000. Voters responses are capped at the top 1,000 voters; votes responses return at most the last 1,000 votes.
- `nickname` on the votes list is optional, trimmed, 2–32 characters, and matched literally and case-insensitively (no wildcard semantics). Invalid values return `400`.
- `rank=nickname` is accepted as a compatibility parameter (any other `rank` value returns `400`); it does not change ordering.
- Route-generated and handled errors are JSON `{ "error": "..." }`: `400` for invalid parameters, malformed/non-object JSON bodies or unsupported object/element combinations; `401` for a missing or invalid key; `415` for unsupported POST body content types; `500` for unexpected server errors; and `503` (generic `{ "error": "The public API is temporarily unavailable." }`) when the service is unavailable. Unsupported HTTP methods receive the framework's default `405` response (the route exports `GET`, `POST` and `OPTIONS`), not this JSON error shape.
- Reporting responses (server detail, voters and votes) send `Cache-Control: public, max-age=180`, so results may be up to 3 minutes old and callers may cache them for up to 3 minutes. Claim checks, claim updates and errors send `Cache-Control: no-store`.

See `/help/api` and `/votifier-setup` for parameter tables, examples, a poller configuration and troubleshooting.

### Themes

- **All 35 built-in DaisyUI themes** are enabled via `@plugin "daisyui" { themes: all; }` in `src/app/globals.css`.
- First visit follows the OS setting: **dark → `business`**, **light → `fantasy`** (bootstrap script in `src/app/layout.tsx` applies the attribute before paint).
- The **theme picker** fixed at the bottom-right lists every theme with colour previews, search, and a **Follow system** option. Manual selections persist in `localStorage`.

---

## Database & Supabase

Migrations live in `supabase/migrations/`:

1. `20261221000000_init.sql` — initial tables (`profiles`, `servers`, `reviews`, `favorites`, `votes`, `posts`, `media_assets`), indexes, triggers (`handle_new_user`, counters, rating refresh, role guard), baseline RPCs (`cast_vote`, `increment_server_view`, `record_server_join`, `increment_media_download`, `reset_monthly_votes`, `is_admin`), initial RLS policies, table grants and the public `media` Storage bucket + policies.
2. `20261221000001_vote_rpc.sql` — adds the initial `get_top_voters(uuid, int)` security-definer aggregate so the public leaderboard works without exposing the private `votes` table (which stores hashed network-address fingerprints).
3. `20261221000002_security_hardening.sql` — replaces `get_top_voters` with UTC month boundaries and published-server-only filtering; adds the private `server_api_keys` table (regenerating existing server keys once and removing the legacy `api_key` column), service-role-only trusted voting, atomic claim and reset functions, stricter API validation/error handling, and the `pg_cron` monthly reset job `reset-monthly-votes` at `0 0 1 * *` UTC.

### Monthly vote reset

The monthly reset is run by the `pg_cron` job `reset-monthly-votes` at `0 0 1 * *` UTC, calling the service-side `reset_monthly_votes_service()` function. It zeroes `servers.monthly_votes` only; `total_votes` and individual vote rows are retained (individual votes remain claimable for 24 hours after they are cast). `on_vote_delete` decrements monthly counters only for votes in the current month, and `get_top_voters` uses the UTC month and only published servers. On a hosted project, confirm `pg_cron` is available and the job exists in Database → Cron Jobs (or query `select * from cron.job where jobname = 'reset-monthly-votes';`).

`supabase/seed.sql` provisions the admin auth user, 30 realistic Hytale servers, votes, reviews, 8 long-form articles, 8 media assets and the admin profile. It is intended for a fresh project and should be run once; server inserts are not conflict-handled, so re-running it on populated data will conflict. Server and article IDs are generated at seed time; tie content to the admin account via the fixed UUID `a0000000-0000-4000-8000-000000000001`.

### Using a hosted Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Link and push the migrations: `npx supabase link --project-ref <ref>` then `npx supabase db push` (or `npm run db:push` when the global CLI is on `PATH`). Confirm the `reset-monthly-votes` job exists under Database → Cron Jobs.
3. Starter content is optional. For a fresh project, run `supabase/seed.sql` once in the SQL editor (or via `psql`) if you want the seeded admin and sample content. The seed creates `admin@hytaleserverlist.gg` / `Admin123!` as a **local bootstrap only**: change its password and email in Supabase Auth before exposing the site (or create your own admin, promote it and demote/remove the seeded account). If you skip the seed, register your first account through `/register` with a real email (or create the user in Supabase Dashboard → Authentication → Users), then promote its profile in the SQL editor: `update public.profiles set role = 'admin' where username = '<your-username>';` (the `handle_new_user` trigger creates the profile on sign-up), and sign in at `/admin` to verify.
4. Copy the Project URL, publishable key and secret key into `.env.local` (or your host's env settings; `supabase status` prints these as `PUBLISHABLE_KEY` and `SECRET_KEY`). Set `NEXT_PUBLIC_SITE_URL` to your public HTTPS origin — it is used in metadata, auth email redirects, sitemap/robots and API docs. Optionally set `VOTE_HASH_PEPPER` to a long random server-only secret. Never expose the secret key or pepper to the browser. Without the secret key, trusted voting is unavailable and `/api/v1` returns `503`.
5. In **Authentication → URL Configuration**, add `https://your-domain.com/**` (at minimum `/auth/callback`) to the redirect allow-list. Configure custom SMTP / a verified sender for reliable password-reset delivery; hosted default email limits are not suitable for production.
6. The `media` Storage bucket is created by the migration. If bucket creation is restricted in your plan, create a public bucket named `media` and re-run the storage policy section.
7. To give a server owner their key, copy **Server API key** from Admin → Servers → [server]. Keys live in the private `server_api_keys` table. If a key is exposed, replace it directly in the Supabase dashboard/SQL as an admin-side database operation (there is no rotation button in the admin UI), then notify the owner; the old key stops working immediately.

### Useful scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |
| `npm run db:start` / `db:stop` | Start/stop local Supabase |
| `npm run db:reset` | Recreate local DB, apply migrations + seed |
| `npm run db:push` / `db:status` | Push migrations / show local keys |

The `db:*` scripts call the global `supabase` binary on `PATH`; if you use the CLI through `npx` instead, run `npx --yes supabase start`, `npx --yes supabase status`, `npx --yes supabase db reset`, etc. manually.

---

## Project structure

```
supabase/
  config.jsonc                 Local stack config (553xx ports, auth redirect URLs)
  migrations/                  Schema, RLS, RPCs, Storage policies, private API keys, pg_cron reset
  seed.sql                     Fresh-project admin bootstrap + starter content
src/
  app/
    actions/                   Server actions: auth, trusted voting, servers/reviews, blog, media, profile
    api/v1/route.ts            Public HTTP vote-rewards (pull/claim) API (alias at /api)
    admin/                     Admin layout + overview, servers, blog, media, users
    auth/callback, confirm/    Supabase Auth PKCE/token-hash callback routes
    server/[slug]/             Detail + vote pages
    servers/, find/            Directory, sorted lists, advanced search
    gamemode/, tag(s)/, versions/, countries/ ... taxonomy pages
    blog/, media/, stats/, help/, help/api/, ... content pages
    layout.tsx, page.tsx, globals.css
  components/                  Header, footer, theme picker, cards, forms, admin UI, markdown, etc.
  lib/
    supabase/                  Browser, server (cookies) and service-role clients + env helpers
    data.ts                    All server-side queries
    auth.ts                    Cached session + requireUser/requireAdmin
    constants.ts, utils.ts, types.ts, search-params.ts, upload.ts
  proxy.ts                     Next.js 16 proxy (session refresh + /admin auth gate)
public/
  servers/banners/*.svg        30 original generated banner artworks
  servers/icons/*.webp         10 real community server icons (fallbacks for the rest)
  blog/*                       Article cover art
  media/*                      Promo banners, icons, wallpapers and social cards
```

---

## Design notes

- Typography uses **Roboto Slab** 700 for headings and the main-nav site name, **Cinzel** for display accents and **Manrope** for UI text, loaded via `next/font`.
- Visual identity: ornate golden compass gem emblem logo (`public/logo.png`), portal hero with floating server cards, gradient borders, custom rank medals, theme-aware glass surfaces and subtle grid/aurora backgrounds.
- Fully responsive: mobile navigation drawer, stacked cards, horizontal-scroll tables with progressive column disclosure and compact floating theme button.
- Accessibility: semantic headings/landmarks, breadcrumbs, `aria` labels/pressed/expanded states, keyboard-operable dropdowns, lightbox Escape handling, reduced-motion support, visible focus outlines.

---

## Verification and manual smoke checklist

Run these static checks before shipping. There is no automated test script or test suite in this repository at baseline:

```bash
npm run lint
npm run typecheck
npm run build
```

Against a freshly reset local Supabase project with `.env.local` configured (including `SUPABASE_SECRET_KEY`), manually verify:

- Registration, sign-in/out, profile update, forgot-password email in Mailpit (`http://127.0.0.1:55324`) → callback → password reset → signed-in session. Local confirmations are disabled, so registration should sign in immediately.
- Vote casting updates counters and a second vote from the same network address within 24 hours is rejected; with `SUPABASE_SECRET_KEY` removed, voting shows a friendly unavailable message instead of writing directly.
- Favourite toggle; review creation is limited to one review per server per signed-in member, authors can delete their own review and write a new one (no in-place edit), and administrators can remove reviews.
- Direct REST attempts as a regular user to publish a post, promote themselves or read `server_api_keys` are rejected by RLS/triggers; trusted voting/claim functions are service-role-only.
- Admin create/edit server with real Storage uploads for banner & icon; the new listing is visible publicly; the admin edit page shows the server's private API key and there is no rotation button.
- Admin create a blog article with required excerpt and Markdown preview; public article renders; admin add a media asset; public gallery filter/lightbox/download and download counter work.
- Public API: invalid key returns `401`; check status flows `0 → 1 → 2`; claim POST returns `1`; GET with `action=post` still works; voters/votes lists return JSON and HTML; server detail JSON includes all documented fields; malformed parameters return `400`; reporting responses send `Cache-Control: public, max-age=180`; claims and errors send `no-store`; with `SUPABASE_SECRET_KEY` missing, `/api/v1` returns `503` with `{ "error": "The public API is temporarily unavailable." }`.
- Monthly reset: set a server's `monthly_votes` and `total_votes`, invoke `reset_monthly_votes_service()` in a test context or wait for the `pg_cron` job, and confirm only `monthly_votes` is zeroed while `total_votes` and the `votes` rows remain.
- Theme picker: all 35 themes listed, switching applies instantly, persists across reload, and “Follow system” clears storage and returns to Fantasy/Business; `npm run lint`, `npm run typecheck` and `npm run build` all pass.

> Hytale and associated Hytale images are copyright of Hypixel Studios. This project is an independent fan directory and is not affiliated with or endorsed by Hypixel Studios.
