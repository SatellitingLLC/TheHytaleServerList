# The Hytale Server List

A complete, production-ready Hytale server directory built with **Next.js 16 (App Router)**, **Supabase** (Postgres, Auth, Storage, Row Level Security) and **Tailwind CSS v4 + DaisyUI 5**.

It combines the best of both reference directories — ranked server listings, voting, reviews, gamemodes/tags, countries, versions, a blog, a media/brand kit, advanced search, server-owner tooling and a Votifier-style rewards API — into one original, admin-curated site. There is **no demo mode or hardcoded fallback data**: every listing, vote, review, article, media asset and user lives in Supabase.

---

## Quick start (local)

Requirements: Node.js 20.9+ (tested on Node 24), Docker Desktop (running), and the Supabase CLI (`npm i -g supabase` or `npx supabase`).

```bash
# 1. Install dependencies
npm install

# 2. Start the local Supabase stack (config uses ports 553xx to avoid clashes)
npm run db:start

# 3. Read the generated keys/URLs
npm run db:status
```

Create `.env.local` (start from `.env.example`) using the values printed by `supabase status`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from `supabase status`>
SUPABASE_SERVICE_ROLE_KEY=<service_role key from `supabase status`>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> The project is already configured for local ports `55321` (API), `55322` (DB), `55323` (Studio), `55324` (Mailpit) and `55327` (Analytics). See `supabase/config.jsonc`.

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

Sign in at `/login` to open the admin dashboard at `/admin`. **Change this password on any public deployment** (you can use the forgot-password flow or Supabase dashboard). Public registration always creates a regular `user` account.

### Local test inbox

Password-reset and confirmation emails are captured locally by Mailpit. Open `http://127.0.0.1:55324` (from `supabase status` → `MAILPIT_URL`) to read them.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (browser + server clients) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/publishable key (browser + server clients) |
| `SUPABASE_SERVICE_ROLE_KEY` | Recommended | Server-only key used by the public vote/reward API (`/api/v1`) to authenticate server keys and read/update private vote records. Never expose publicly. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used in metadata, emails, API docs and sitemap. Defaults to `http://localhost:3000`. |

Missing core Supabase env vars raise a clear configuration error instead of silently falling back to fake data.

---

## What is included

### Public directory

- **Home** (`/`) — portal hero, live stats, editor's spotlight, top-voted servers, top-rated & most-played sidebars, gamemode and country grids, how-to-join steps, latest articles, FAQ and CTA.
- **Server lists** — `/servers` (sortable, searchable, paginated, 15 per page), `/servers/players`, `/servers/latest`, `/servers/updated`, `/servers/random`, `/servers/list/[page]`, `/most-played-hytale-servers`. All `/servers/*` views share a tabbed directory.
- **Advanced search** (`/find`) — keyword search, multi-select gamemode/tag checkboxes, country, Hytale version, online/offline status and sort order. `/search` redirects here with the query preserved.
- **Server detail** (`/server/[slug]`) — wide **banner** + square **icon** (with branded fallbacks), tags, live stats, Markdown description, optional YouTube gameplay embed, community reviews & rating breakdown, FAQ, top voters, connect card, share tools, similar servers, view tracking. `/server/[slug]/vote` handles 24-hour-cooldown voting.
- **Taxonomies** — `/gamemode`, `/gamemode/[slug]` (16 gamemodes), `/tags`, `/tag/[slug]` (gamemodes + feature tags), `/versions`, `/version/[slug]`, `/countries`, `/country/[slug]` (with friendly aliases like `/country/united-states-of-america`).
- **Blog** (`/blog`, `/blog/[slug]`) — category filters, pagination, featured article, Markdown + GFM rendering, related posts, JSON-LD. **Only administrators can author posts**, enforced by server actions and Postgres RLS.
- **Media kit** (`/media`) — admin-managed banners, icons, wallpapers and promo cards with type filters, preview lightbox, download tracking in Supabase and copy-link.
- **Info & resources** — `/about`, `/stats` (computed live), `/help`, `/help/api`, `/votifier-setup`, `/hosting` (plus `/servers/hosting` redirect), `/hytale`, `/partners`, `/your-server` (submission instructions; management is admin-only), `/legal`, `/privacy`, `/terms` and legacy redirects (`/privacy-policy`, `/terms-of-service`, `/download-votifier-for-hytale`, `/password-reset`, `/activation/resend`, `/server/add`, `/ticket/add`, `/blogs`).
- **SEO** — dynamic `sitemap.xml` and `robots.txt`, Open Graph/Twitter metadata, FAQ and Article JSON-LD, real 404 responses.

### Accounts & permissions

| Capability | Visitor | Member (Supabase Auth) | Admin |
| --- | --- | --- | --- |
| Browse, search, filter, read blog/media | ✅ | ✅ | ✅ |
| Vote (once / server / 24h) | ✅ | ✅ | ✅ |
| Save favourites | — | ✅ | ✅ |
| Write a review (one per server) | — | ✅ | ✅ |
| Edit own profile, delete own review | — | ✅ | ✅ |
| Manage servers (create/edit/delete, upload banner/icon) | — | — | ✅ |
| Author/edit/delete blog posts | — | — | ✅ |
| Manage media assets & Storage uploads | — | — | ✅ |
| Promote/demote users | — | — | ✅ |

Admin gating is layered: `src/proxy.ts` refreshes sessions and blocks unauthenticated access to `/admin` and `/manage`; admin layouts/pages/actions re-check the `profiles.role = 'admin'` value; and Postgres RLS blocks non-admin writes even if someone calls the Supabase REST API directly. Profile updates cannot change roles (`profiles_guard_role` trigger).

### Admin dashboard (`/admin`)

- **Overview** — live counts (published servers, monthly votes, reviews, articles, media, users), top-server leaderboard and recent reviews.
- **Servers** — searchable table; create/edit form with banner & icon upload/URL fields, Markdown description, country, version, status, players, uptime, tags, social links, YouTube embed, publish/feature/sponsor flags, and read-only API key with copy button.
- **Blog** — article list; Markdown editor with **Write / Preview** tabs, cover upload, category, publish toggle, date, read time, automatic excerpt/word stats. Author is always the signed-in admin.
- **Media** — add/edit/delete assets; upload files to the `media` Supabase Storage bucket (admin-only RLS) or use site paths/URLs.
- **Users** — review registered accounts and promote/demote admins (you cannot demote yourself).

### Public voting API

Base URL: `${NEXT_PUBLIC_SITE_URL}/api/v1` (also aliased at `/api`). Authenticated by the server's private `api_key`, displayed to admins on the server edit page. Requires `SUPABASE_SERVICE_ROLE_KEY`.

| Purpose | Request |
| --- | --- |
| Check vote status | `GET /api/v1?object=votes&element=claim&key={key}&username={name}` → `0` none, `1` unclaimed, `2` claimed (add `format=json` or `identifier=...` for JSON) |
| Mark vote claimed | `POST /api/v1?action=post&object=votes&element=claim&key={key}&username={name}` (or GET with `action=post`) → `0` none, `1` claimed |
| Voters list | `GET /api/v1?object=servers&element=voters&key={key}&month=current|previous&format=json|html&limit=100` |
| Votes list | `GET /api/v1?object=servers&element=votes&key={key}&format=json|html&limit=100&nickname=...` |
| Server detail | `GET /api/v1?object=servers&element=detail&key={key}` |

See `/help/api` and `/votifier-setup` for parameter tables, examples and troubleshooting. CORS is enabled.

### Themes

- **All 35 built-in DaisyUI themes** are enabled via `@plugin "daisyui" { themes: all; }` in `src/app/globals.css`.
- First visit follows the OS setting: **dark → `business`**, **light → `fantasy`** (bootstrap script in `src/app/layout.tsx` applies the attribute before paint).
- The **theme picker** fixed at the bottom-right lists every theme with colour previews, search, and a **Follow system** option. Manual selections persist in `localStorage`.

---

## Database & Supabase

Migrations live in `supabase/migrations/`:

1. `20261221000000_init.sql` — tables (`profiles`, `servers`, `reviews`, `favorites`, `votes`, `posts`, `media_assets`), indexes, triggers (`handle_new_user`, counters, rating refresh, role guard), RPCs (`cast_vote`, `increment_server_view`, `record_server_join`, `increment_media_download`, `reset_monthly_votes`, `is_admin`), full RLS policies, table grants and the public `media` Storage bucket + policies.
2. `20261221000001_vote_rpc.sql` — `get_top_voters(uuid, int)` security-definer aggregate so the public leaderboard works without exposing the private `votes` table (which stores hashed network fingerprints).

`supabase/seed.sql` provisions the admin auth user, 30 realistic Hytale servers, votes, reviews, 8 long-form articles, 8 media assets and the admin profile. Server and article IDs are generated at seed time; tie content to the admin account via the fixed UUID `a0000000-0000-4000-8000-000000000001`.

### Using a hosted Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Link and push the migrations: `npx supabase link --project-ref <ref>` then `npm run db:push`. Run `supabase/seed.sql` in the SQL editor (or via `psql`) if you want the starter content. If you only want the schema, skip the seed and create an admin profile manually (`update public.profiles set role = 'admin' where username = '...'`).
3. Copy Project URL, anon key and service role key into `.env.local` (or your host's env settings) and set `NEXT_PUBLIC_SITE_URL` to your public origin.
4. In **Authentication → URL Configuration**, add `https://your-domain.com/**` (at minimum `/auth/callback`) to the redirect allow-list.
5. The `media` Storage bucket is created by the migration. If bucket creation is restricted in your plan, create a public bucket named `media` and re-run the storage policy section.

### Useful scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |
| `npm run db:start` / `db:stop` | Start/stop local Supabase |
| `npm run db:reset` | Recreate local DB, apply migrations + seed |
| `npm run db:push` / `db:status` | Push migrations / show local keys |

---

## Project structure

```
supabase/
  config.jsonc                 Local stack config (553xx ports, auth redirect URLs)
  migrations/                  Schema, RLS, RPCs, Storage policies
  seed.sql                     Admin account + starter content
src/
  app/
    actions/                   Server actions: auth, servers/votes/reviews, blog, media, profile
    api/v1/route.ts            Public voting/reward API (alias at /api)
    admin/                     Admin layout + overview, servers, blog, media, users
    auth/callback, confirm/    Supabase Auth PKCE/token-hash callback routes
    server/[slug]/             Detail + vote pages
    servers/, find/            Directory, sorted lists, advanced search
    gamemode/, tag(s)/, versions/, countries/ ... taxonomy pages
    blog/, media/, stats/, help/, help/api/, ... content pages
    layout.tsx, page.tsx, globals.css
  components/                  Header, footer, theme picker, cards, forms, admin UI, markdown, etc.
  lib/
    supabase/                  Browser, server (cookies) and admin clients + env helpers
    data.ts                    All server-side queries
    auth.ts                    Cached session + requireUser/requireAdmin
    constants.ts, utils.ts, types.ts, search-params.ts, upload.ts
  proxy.ts                     Next.js 16 proxy (session refresh + /admin auth gate)
public/
  servers/banners/*.svg        30 original generated banner artworks
  servers/icons/*.webp         11 real community server icons (fallbacks for the rest)
  blog/*                       Article cover art
  media/*                      Promo banners, icons, wallpapers and social cards
```

---

## Design notes

- Typography pairs **Cinzel** (display) with **Manrope** (UI), loaded via `next/font`.
- Original visual identity: astral-compass logo mark, portal hero with floating live-server cards, gradient borders, custom rank medals, theme-aware glass surfaces and subtle grid/aurora backgrounds.
- Fully responsive: mobile navigation drawer, stacked cards, horizontal-scroll tables with progressive column disclosure and compact floating theme button.
- Accessibility: semantic headings/landmarks, breadcrumbs, `aria` labels/pressed/expanded states, keyboard-operable dropdowns, lightbox Escape handling, reduced-motion support, visible focus outlines.

---

## Verified end-to-end

The final build was exercised locally against Supabase with a real browser:

- Registration, sign-in/out, profile update, forgot-password email → callback → password reset → signed-in session.
- Vote casting + 24-hour duplicate rejection + DB counters.
- Favourite toggle, review creation (with RLS-enforced authorship/one-per-server), admin-gated routes.
- Direct REST attempts as a regular user to publish a post or promote themselves are rejected by RLS/triggers.
- Admin create server with real Storage uploads for banner & icon; new listing visible publicly.
- Admin create blog article with Markdown preview; public article renders.
- Admin add media asset, public gallery filter/lightbox/download with DB download counter.
- Public API: invalid key `401`, claim status transitions `0 → 1 → 2`, claim POST `1`, voters/votes list JSON & HTML, server detail.
- Theme picker: all 35 themes listed, switching applies instantly, persists across reload, “Follow system” clears storage and returns to Fantasy/Business.
- `npm run lint`, `npm run typecheck` and `npm run build` all pass.

> Hytale and associated Hytale images are copyright of Hypixel Studios. This project is an independent fan directory and is not affiliated with or endorsed by Hypixel Studios.
