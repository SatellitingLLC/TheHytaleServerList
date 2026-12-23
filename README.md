# The Hytale Server List

A complete, production-ready Hytale server directory built with **Next.js 16 (App Router)**, **Supabase** (Postgres, Auth, Storage, Row Level Security) and **Tailwind CSS v4 + DaisyUI 5**.

It combines the best of both reference directories — ranked server listings, voting, reviews, gamemodes/tags, countries, versions, a blog, a media/brand kit, advanced search, self-service server-owner listings (owner-managed content, an FAQ builder and validated image uploads) with admin moderation, native Votifier vote push (V2 token/HMAC preferred, V1 RSA legacy) and an optional HTTP vote-rewards (pull/claim) API — into one original, community-run site. There is **no demo mode or hardcoded fallback data**: every listing, vote, review, article, media asset and user lives in Supabase.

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

Create `.env` from `.env.example`, using the values printed by `supabase status` plus your Cloudflare Turnstile keys (the Supabase CLI only reads this root `.env`, not `.env.local`; Next.js loads both):

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY from `supabase status`>
SUPABASE_SECRET_KEY=<SECRET_KEY from `supabase status`>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=<Cloudflare Turnstile site key>
# Local Supabase CLI only (read from the root .env for supabase/config.jsonc):
TURNSTILE_SECRET_KEY=<Cloudflare Turnstile secret key>
# Optional server-only network-address vote fingerprint pepper:
# VOTE_HASH_PEPPER=<long random secret>
```

Local Supabase auth has CAPTCHA protection enabled with Cloudflare Turnstile (`supabase/config.jsonc`), so `TURNSTILE_SECRET_KEY` must be present in the root `.env` before running `npm run db:start`. The Next.js app itself never reads or needs the Turnstile secret.

> The project is already configured for local ports `55321` (API), `55322` (DB), `55323` (Studio), `55324` (Mailpit) and `55327` (Analytics). See `supabase/config.jsonc`.

`SUPABASE_SECRET_KEY` is required for trusted voting, native Votifier push delivery/logging, owner server image uploads and the optional `/api/v1` vote-rewards API. If it is missing, voting shows a friendly unavailable error, owner image uploads return `503` and `/api/v1` returns `503` with a generic error. Never commit `.env` or `.env.local` or expose the secret key or `VOTE_HASH_PEPPER` to the browser. Votifier push needs no additional required environment variables and requires the Node.js runtime with outbound TCP access to listener ports. Owner banner/icon uploads use the `sharp` dependency and the Node.js runtime for `/api/uploads/server-image`.

Apply the schema and seed content (30 servers, ~2,760 votes, 105 reviews, 8 articles, 8 media assets, admin account):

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
| `SUPABASE_SECRET_KEY` | Yes for trusted voting, Votifier push delivery/logging, owner server image uploads + `/api/v1` (optional only if you do not use voting, Votifier push, owner image uploads or the public API) | Server-only secret key (`sb_secret_...`) used by trusted voting/claim actions, Votifier push delivery (loading private configs and recording delivery outcomes), owner server image uploads (storing re-encoded WebP files in the `server-media` bucket) and the optional `/api/v1` vote-rewards API to reach private vote records, `server_api_keys`, `server_votifier_configs` and `votifier_deliveries`; replaces the legacy service-role key. Never expose publicly. |
| `VOTE_HASH_PEPPER` | No (recommended for production) | Long random server-only secret used to HMAC network-address vote fingerprints. If absent, the secret key (or a local development fallback) is used. Never expose publicly. |
| `VOTIFIER_ALLOW_PRIVATE_HOSTS` | No (local testing only; leave unset in production) | Test-only escape hatch for throwaway mock-listener scripts. It is honored only when set to `true`, `NODE_ENV !== "production"` **and** the sender is called with the internal `allowPrivateHosts: true` option; production vote delivery never passes that option, so loopback/private targets and ports below 1024 stay blocked. Never enable this in production. |
| `NEXT_PUBLIC_SITE_URL` | No (set for production) | Canonical public URL used in metadata, auth email redirects, sitemap/robots and API docs. Defaults to `http://localhost:3000`; use your public HTTPS origin in production. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No (required for auth CAPTCHA) | Public Cloudflare Turnstile site key. Renders the CAPTCHA widget on `/login`, `/register` and `/forgot-password` and is forwarded to Supabase Auth as `captchaToken`. Safe to expose to the browser; leave unset only when Supabase Auth CAPTCHA protection is disabled. |
| `TURNSTILE_SECRET_KEY` | Local Supabase CLI only | Cloudflare Turnstile secret read by `supabase/config.jsonc` from the root `.env`. Never add it to hosted app environment variables or expose it publicly; on hosted Supabase, paste it into Authentication → Bot and Abuse Protection instead. |

Missing core Supabase env vars raise a clear configuration error instead of silently falling back to fake data. A missing secret key disables trusted voting, Votifier push delivery/logging and the public API as described above; it does not fall back to an unsafe client-side write path. For migration compatibility, legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` env names are still accepted as fallbacks when the new names are not set. Native Votifier push has no new required env vars; it requires the **Node.js runtime** (Node built-ins `node:net`, `node:crypto` and `node:dns`, not Edge) and outbound TCP from the Next.js server to server listeners.

### Auth CAPTCHA (Cloudflare Turnstile)

Supabase Auth verifies Turnstile tokens server-side for login, registration and password-reset requests; the app only renders the widget (`src/components/turnstile-captcha.tsx`) and passes the token through the auth server actions (`src/app/actions/auth.ts`). The session callback/confirm routes and the authenticated password-update form are not CAPTCHA-gated.

- **Local:** add `TURNSTILE_SECRET_KEY` to the root `.env`, then restart Supabase (`npm run db:stop` then `npm run db:start`). `supabase/config.jsonc` enables `auth.captcha` with provider `turnstile`.
- **Hosted:** deploy with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set, then paste the Turnstile secret in **Supabase Dashboard → Authentication → Bot and Abuse Protection** and enable CAPTCHA for Cloudflare Turnstile. Add the production hostname(s) to the Turnstile widget's hostname allowlist; use a separate widget or Cloudflare test keys for local development.
- Tokens are single-use and expire after 300 seconds, so the widget resets and clears the token after every failed submission attempt. CAPTCHA protection applies to Supabase Auth endpoints only; voting, reviews and `/api/v1` are unaffected.

### Client IP headers and trusted proxies

Vote cooldown enforcement fingerprints the client network address using an HMAC keyed by `VOTE_HASH_PEPPER` (with the secret key or a local development fallback if unset). The app derives the address from `x-real-ip` first, then the right-most hop in `x-forwarded-for`, then `"local"` if neither is present. These headers are trusted and **must be set or overwritten by a properly configured reverse proxy** before requests reach the Next.js server; the app does not verify whether a proxy is present. Directly exposing the Next.js server to clients that can spoof `x-real-ip` or `x-forwarded-for` lets them bypass the 24-hour per-network vote limit. Set `VOTE_HASH_PEPPER` to a long random server-only secret in production and never expose it to the browser.

---

## What is included

### Public directory

- **Home** (`/`) — portal hero, directory stats computed from current Supabase rows (version, status, player counts, max players and uptime are site-maintained listing snapshots — currently set by the site team, with automated server querying planned for later, not live pings), top-voted servers, top-rated & most-played sidebars, gamemode and country grids, how-to-join steps, latest articles, FAQ and CTA.
- **Server directory** — `/servers` (sortable, searchable, paginated, 15 per page; search, tag, country, version, status, sort and page live in query params such as `?q=`, `?tags=`, `?country=`, `?version=`, `?status=`, `?sort=`, `?page=`) and `/servers/random`. Legacy list URLs (`/servers/players`, `/servers/latest`, `/servers/updated`, `/servers/list/[page]`, `/most-played-hytale-servers`) permanently redirect (308) to the matching `/servers?...` view, and `/search` redirects to `/servers?q=...`.
- **Server detail** (`/server/<number>/<slug>`) — canonical numeric URLs: bare `/server/<number>` and wrong/missing slugs 308 to `/server/<number>/<slug>`, and legacy `/server/<slug>` URLs 308 to the numeric path. Compact 468×60 banner strip + square icon with branded fallbacks (uploaded owner images are validated, re-encoded to WebP and stored in the public `server-media` bucket), identity header card (status, featured/sponsored, country, version, monthly rank or Unranked), tags, site-maintained listing snapshots (version, status, player counts, max players and uptime — not editable by owners), Markdown description (up to 5,000 words), optional YouTube gameplay embed, community reviews & rating breakdown with intentional empty states, owner-built FAQ from the curated question bank with plain-text answers up to 500 characters (FAQ section hidden when none are added; FAQPage JSON-LD emitted only when FAQs exist), top voters, a single `CopyAddressField` connect card, share link, similar servers, view tracking and an address-copy counter. `/server/<number>/<slug>/vote` handles 24-hour-cooldown voting (bare/wrong-slug/legacy vote URLs 308 to the canonical vote path).
- **Taxonomies** — landing pages `/gamemode` (16 gamemodes), `/tags` (gamemodes + feature tags), `/versions` and `/countries`. Legacy taxonomy URLs (`/gamemode/[slug]`, `/tag/[slug]`, `/version/[slug]`, `/country/[slug]`, including friendly country aliases like `/country/united-states-of-america`) permanently redirect (308) to the equivalent `/servers?...` filter.
- **Blog** (`/blog`, `/blog/<number>/<slug>`) — category filters, pagination, featured article, Markdown + GFM rendering, related posts, JSON-LD. **Only administrators can author posts**, enforced by server actions and Postgres RLS.
- **Media kit** (`/media`) — admin-managed banners, icons, wallpapers and promo cards with type filters, preview lightbox, download tracking in Supabase and copy-link.
- **Info & resources** — `/about`, `/stats` (computed on request from current Supabase rows), `/help`, `/help/api` (optional HTTP pull/claim API docs), `/votifier-setup` (native Votifier push + optional pull/claim setup guide), `/hosting` (plus `/servers/hosting` redirect), `/hytale`, `/partners`, `/your-server` (self-service listing guide; signed-in owners add/edit/remove their own listings via `/manage/servers`, with auto-generated slugs, validated banner/icon uploads, an FAQ builder and owner-managed content, while version/status/player counts/max players/uptime are site-maintained), `/legal`, `/privacy`, `/terms` and legacy redirects (`/privacy-policy`, `/terms-of-service`, `/download-votifier-for-hytale`, `/password-reset`, `/activation/resend`, `/server/add`, `/ticket/add`, `/blogs`).
- **SEO** — dynamic `sitemap.xml` (canonical numeric server and blog URLs only) and `robots.txt`, Open Graph/Twitter metadata, FAQ and Article JSON-LD, real 404 responses.

### Accounts & permissions

| Capability | Visitor | Member (Supabase Auth) | Admin |
| --- | --- | --- | --- |
| Browse, search, filter, read blog/media | ✅ | ✅ | ✅ |
| Vote (once / server / 24h) | ✅ | ✅ | ✅ |
| Save favourites | — | ✅ | ✅ |
| Write a review (one per server) | — | ✅ | ✅ |
| Edit own profile; delete and rewrite own review (no in-place review edit) | — | ✅ | ✅ |
| Add and manage own server listings (published immediately; owner content: name, tagline, description up to 5,000 words, country/region, up to 5 tags, hostname/IP and port, links, uploaded banner/icon images, FAQ builder with bank questions and plain-text answers up to 500 chars; auto-generated slug; edit/remove; Votifier push config and own API key) | — | ✅ | ✅ |
| Edit site-maintained server fields (version, status, players online, max players, uptime, publish/feature/sponsor flags) | — | — | ✅ |
| Moderate all servers (edit/unpublish/delete, flags, Storage uploads) | — | — | ✅ |
| Author/edit/delete blog posts | — | — | ✅ |
| Manage media assets & Storage uploads | — | — | ✅ |
| Promote/demote users | — | — | ✅ |

Admin gating is layered: `src/proxy.ts` refreshes sessions and blocks unauthenticated access to `/admin` and `/manage`; admin layouts/pages/actions re-check the `profiles.role = 'admin'` value; and Postgres RLS blocks non-admin writes even if someone calls the Supabase REST API directly. Profile updates cannot change roles (`profiles_guard_role` trigger). Self-service server-owner actions (`src/app/actions/own-servers.ts`) require a signed-in session, use the server-only secret client, force `published=true`/`featured=false`/`sponsored=false` on insert, generate a unique URL slug from the server name (reserved names and collisions are suffixed; renaming a server regenerates its slug), validate that owner banner/icon URLs come from uploads in the signed-in user's `server-media` folder (existing stored values are preserved), save owner FAQ rows in `server_faqs`, and verify `owner_id` before edits, deletes, Votifier config writes or API key reads. Owner updates only write owner-editable content, so site-maintained version/status/player counts/max players/uptime are preserved; direct Supabase REST writes remain admin-only under RLS (including `server_faqs` writes and `server-media` uploads, which go through trusted server-side code). Server API keys live in the private `server_api_keys` table and Votifier settings (including V2 tokens) in the private `server_votifier_configs` table (direct REST access admin-only under RLS) with delivery audit in `votifier_deliveries`; owners can view their own API key and manage their own Votifier config through the owner actions, admins can manage all via RLS, and neither is exposed publicly or through `/api/v1`. Voting and claim operations run through service-role-only database functions rather than direct client writes to the private `votes` table.

### Admin dashboard (`/admin`)

- **Overview** — counts computed on request from published servers, monthly votes, reviews, articles, media and users, plus the top-server leaderboard and recent reviews.
- **Servers** — searchable table; create/edit form with a URL slug auto-generated from the server name, validated banner & icon image uploads (PNG/JPEG/WebP/GIF, re-encoded to WebP and stored in the public `server-media` bucket), Markdown description (up to 5,000 words), country, admin-editable version, status, players, max players and uptime, up to 5 tags, social links, YouTube embed, publish/feature/sponsor flags, a FAQ builder (questions from the curated bank with plain-text answers up to 500 chars), the **Votifier vote push** section (enable, protocol V2 recommended / V1 legacy, host, TCP port default 8192, read-only service name `The Hytale Server List`, generate/show/copy V2 token or paste V1 RSA public key, plus last delivery status/error/timestamp) and the server's private API key displayed from `server_api_keys` with a copy button. The key is read-only in the UI; there is no one-click rotation button. Owners get the same Votifier, API key, FAQ builder and image upload controls for their own listings from `/manage/servers/[id]`, but cannot edit site-maintained version/status/player counts/max players/uptime or flags.
- **Blog** — article list; Markdown editor with **Write / Preview** tabs, cover upload, category, publish toggle, date, read time, required excerpt field with character counter, live word count and auto-estimated read time (when read time is left blank). Author is always the signed-in admin.
- **Media** — add/edit/delete assets; upload files to the `media` Supabase Storage bucket (admin-only RLS) or use site paths/URLs.
- **Users** — review registered accounts and promote/demote admins (you cannot demote yourself).

### Native Votifier vote push (default)

Native Votifier push is the standard vote-reward path. After a successful vote RPC, `castVoteAction` schedules a single best-effort delivery with Next.js `after()` (post-response; it never blocks or fails the vote). The delivery helper loads the server's enabled row from `server_votifier_configs` with the secret-key client, pushes the vote over outbound TCP to the server's Votifier-compatible listener, records the attempt in `votifier_deliveries`, and updates `last_status` / `last_error` / `last_attempt_at`.

- **V2 (recommended):** token + HMAC-SHA256 + challenge/ack. The sender reads the greeting `VOTIFIER 2 <challenge>`, builds the inner JSON payload `{"serviceName":"The Hytale Server List","username":...,"address":...,"timestamp":<ms>,"challenge":...}`, signs the exact JSON string with HMAC-SHA256 using the shared token, sends the frame `[0x733A][uint16 BE byte length][JSON {"payload":...,"signature":...}]`, and requires a JSON response with `status: "ok"` (errors/rejections surface as typed delivery errors). Configure the same token under the key `The Hytale Server List` in the listener config, e.g. `{ "Tokens": { "The Hytale Server List": "<token>" } }` or the NuVotifier-style `tokens:` map in `config.yml`.
- **V1 (legacy):** RSA public key from `mods/HSL_Votifier/rsa/public.key` (PEM or bare base64; RSA 2048-bit or stronger). The sender encrypts `VOTE\n<serviceName>\n<username>\n<address>\n<timestampMillis>\n` with RSA PKCS#1 v1.5 padding (`RSA_PKCS1_PADDING`) and writes the key-size block to the listener. V1 has no token, challenge or acknowledgement, so a completed write is reported as best-effort success.
- **Owner and admin configuration:** **Manage servers → Edit listing → Votifier vote push** lets a signed-in owner enable/disable push, choose V2 or V1, set the listener host and TCP port (default 8192, separate from the game port), generate/copy a V2 token or paste the V1 RSA public key, and see the last delivery status, error and timestamp — no staff intervention needed. Admins have the same controls at **Admin → Servers → [server] → Votifier vote push** and can moderate any listing. Host syntax, token length (16–512 printable ASCII characters, no spaces) and RSA key strength are validated on save; DNS resolution and SSRF checks run at send time so a temporarily offline hostname does not block saving. Configs are optional: the 30 seeded servers and any existing servers keep working with no config row (disabled).
- **Network and SSRF hardening:** `src/lib/votifier.ts` is server-only and uses Node built-ins (`node:net`, `node:crypto`, `node:dns`) — no external Votifier npm package. It requires the **Node.js runtime** (not Edge). At send time it validates the host, resolves DNS via `dns.lookup(host, { all: true, verbatim: true })`, rejects loopback/private/link-local/CGNAT/multicast/unspecified/reserved IPv4 and IPv6 ranges (including IPv4-mapped, NAT64, 6to4, Teredo, documentation and unique-local ranges), rejects ports below 1024, connects only to the validated resolved IP, and enforces ~3-second connect/response timeouts plus greeting/response/packet size caps. Production delivery never enables the private-host escape hatch.
- **Voter address and privacy:** Votifier payloads require a valid voter IP. `castVoteAction` derives the client address from `x-real-ip` first, then the right-most `x-forwarded-for` hop (the same trusted-proxy assumption as vote fingerprinting), and falls back to `127.0.0.1` when the value is not a valid IPv4/IPv6 (for example `"local"`). The site's `votes` table still stores only the HMAC fingerprint; the raw address is passed to the push in memory and is not stored in the site database. The server owner's listener receives the username, address and timestamp as part of the Votifier protocol.
- **Delivery semantics and logging:** At-most-once, single attempt, no automatic retries (Votifier has no idempotency ID). A push failure never affects the voter's response. Admin-only `votifier_deliveries` rows store protocol, username, status (`ok`/`error`), sanitized error text and timestamps; `last_status`, `last_error` and `last_attempt_at` live on `server_votifier_configs`. Tokens/keys are never logged or exposed through public queries or `/api/v1`, and the token is redacted from any remote error message before storage/logging.
- **One reward path:** If a server also uses the pull/claim API, owners must pick only one reward path. Do not enable Votifier push and poll/claim for the same server, or players may be rewarded twice.
- **Local testing escape hatch:** `VOTIFIER_ALLOW_PRIVATE_HOSTS=true` combined with the internal `allowPrivateHosts: true` sender option is honored only when `NODE_ENV !== "production"`. It exists for throwaway local mock-listener tests; production vote delivery never passes that option and the SSRF guard remains enforced. Leave the variable unset in production.

### Optional alternative: HTTP pull/claim vote-rewards API

Base URL: `${NEXT_PUBLIC_SITE_URL}/api/v1` (also aliased at `/api`). Authenticated by the server's private API key passed as the `key` query parameter. This is an optional alternative for hosts or plugins that cannot open a listener port or need reporting/audit — native Votifier push above is the standard reward path.

> **Reward-path warning:** Pick one path per server. Enabling native Votifier push and also polling/claiming votes through this API for the same server can deliver rewards twice. Native Votifier push setup is documented at `/votifier-setup`.

Server API keys are generated per server and stored in the private `server_api_keys` table; only trusted server-side code can read them directly (RLS blocks direct REST access). Owners see and copy their key at **Manage servers → Edit listing → Server API key**; admins also see it at **Admin → Servers → [server] → Server API key**. Keys are never exposed publicly; if one is exposed, an admin must replace it in the database. The API requires `SUPABASE_SECRET_KEY` on the server: if it is missing or unavailable, `/api/v1` returns `503` with `{ "error": "The public API is temporarily unavailable." }` and voting shows a friendly unavailable error. CORS is enabled.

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

See `/help/api` (API reference) and `/votifier-setup` (native Votifier push setup plus the optional pull/claim walkthrough) for parameter tables, examples, configuration snippets and troubleshooting.

### Themes

- **All 35 built-in DaisyUI themes** are enabled via `@plugin "daisyui" { themes: all; }` in `src/app/globals.css`.
- First visit follows the OS setting: **dark → `night`**, **light → `cmyk`** (bootstrap script in `src/app/layout.tsx` applies the attribute before paint).
- The **theme picker** fixed at the bottom-right lists every theme with colour previews, search, and a **Follow system** option. Manual selections persist in `localStorage`.

---

## Database & Supabase

Migrations live in `supabase/migrations/`:

1. `20261221000000_init.sql` — initial tables (`profiles`, `servers`, `reviews`, `favorites`, `votes`, `posts`, `media_assets`), indexes, triggers (`handle_new_user`, counters, rating refresh, role guard), baseline RPCs (`cast_vote`, `increment_server_view`, `record_server_join`, `increment_media_download`, `reset_monthly_votes`, `is_admin`), initial RLS policies, table grants and the public `media` Storage bucket + policies.
2. `20261221000001_vote_rpc.sql` — adds the initial `get_top_voters(uuid, int)` security-definer aggregate so the public leaderboard works without exposing the private `votes` table (which stores hashed network-address fingerprints).
3. `20261221000002_security_hardening.sql` — replaces `get_top_voters` with UTC month boundaries and published-server-only filtering; adds the private `server_api_keys` table (regenerating existing server keys once and removing the legacy `api_key` column), service-role-only trusted voting, atomic claim and reset functions, stricter API validation/error handling, and the `pg_cron` monthly reset job `reset-monthly-votes` at `0 0 1 * *` UTC.
4. `20261221000003_post_numbers.sql` — adds `posts.post_number` (backfilled in publication order, unique, positive, sequence defaults and grants) for canonical `/blog/<number>/<slug>` URLs.
5. `20261222000000_server_urls_and_faq.sql` — adds `servers.server_number` (backfilled in listing order, unique, positive, sequence defaults and grants for `authenticated` and `service_role` so admin inserts through the publishable client work) for canonical `/server/<number>/<slug>` URLs, plus `servers.faq_enabled boolean not null default true` (dropped again by migration #8).
6. `20261222000001_votifier_push.sql` — adds the private `server_votifier_configs` table (server_id PK/FK cascade, enabled, protocol `v1`/`v2` default `v2`, host, port default 8192 with 1–65535 check, public_key, token, last_status/last_error/last_attempt_at, updated_at, enabled-host/auth checks) and the `votifier_deliveries` audit table (bigserial id, server_id FK cascade, protocol, username, status, error, attempted_at, delivered_at, index on server_id + attempted_at). RLS is enabled: `authenticated` admins (via `public.is_admin()`) can select/insert/update/delete configs and select deliveries; `public`/`anon` have no access; `service_role` has full table and sequence access for vote delivery and logging.
7. `20261223000000_limit_server_tags.sql` — truncates any existing server `tags` arrays to their first five entries and adds the `servers_tags_max_5` check constraint (`cardinality(tags) <= 5`) to match the self-service/admin form limit.
8. `20261224000000_server_faqs_and_cleanup.sql` — adds the public `server_faqs` table (server_id FK cascade, question 3–200 chars, answer 1–500 chars, sort_order, timestamps, unique-per-server case-insensitive question index, `updated_at` trigger), RLS policies (public select only while the parent server is published; admin-only direct insert/update/delete; owner FAQ writes go through trusted server actions using the secret-key client, while admin FAQ writes use the admin's RLS-authenticated client) and grants; drops the legacy `servers.faq_enabled` column; creates the public `server-media` Storage bucket (5 MB limit, `image/webp` only, public read policy, no client write policies — uploads go through `/api/uploads/server-image` using the server-only secret-key client).

### Monthly vote reset

The monthly reset is run by the `pg_cron` job `reset-monthly-votes` at `0 0 1 * *` UTC, calling the service-side `reset_monthly_votes_service()` function. It zeroes `servers.monthly_votes` only; `total_votes` and individual vote rows are retained (individual votes remain claimable for 24 hours after they are cast). `on_vote_delete` decrements monthly counters only for votes in the current month, and `get_top_voters` uses the UTC month and only published servers. On a hosted project, confirm `pg_cron` is available and the job exists in Database → Cron Jobs (or query `select * from cron.job where jobname = 'reset-monthly-votes';`).

`supabase/seed.sql` provisions the admin auth user, 30 realistic Hytale servers (explicit `server_number` 1–30 with the sequence set to 30; each server has at most 5 tags), ~2,760 vote rows (2,765 including six previous-month rows for Noob Friendly), 105 reviews, 8 long-form articles, 8 media assets and the admin profile. No Votifier configs are seeded: the seeded servers have no `server_votifier_configs` row, so push is disabled until the listing owner or an admin configures it (existing servers keep working unchanged). It also includes preview listings for empty states: #10 and #24 missing banners, #11/#13/#16/#18 zero reviews, #15 previous-month-only votes (zero current-month voters), #17 missing description, #18/#29 zero votes, and #16/#30 offline. No FAQs are seeded, so the FAQ section is hidden on every listing until an owner or admin adds entries from the question bank. It is intended for a fresh project and should be run once; server inserts are not conflict-handled, so re-running it on populated data will conflict. Server and article IDs are generated at seed time; tie content to the admin account via the fixed UUID `a0000000-0000-4000-8000-000000000001`.

### Using a hosted Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Link and push the migrations: `npx supabase link --project-ref <ref>` then `npx supabase db push --remote` (the CLI defaults `db push` to local in this version). Confirm the `reset-monthly-votes` job exists under Database → Cron Jobs.
3. Starter content is optional. For a fresh project, run `supabase/seed.sql` once in the SQL editor (or via `psql`) if you want the seeded admin and sample content. The seed creates `admin@hytaleserverlist.gg` / `Admin123!` as a **local bootstrap only**: change its password and email in Supabase Auth before exposing the site (or create your own admin, promote it and demote/remove the seeded account). If you skip the seed, register your first account through `/register` with a real email (or create the user in Supabase Dashboard → Authentication → Users), then promote its profile in the SQL editor: `update public.profiles set role = 'admin' where username = '<your-username>';` (the `handle_new_user` trigger creates the profile on sign-up), and sign in at `/admin` to verify.
4. Copy the Project URL, publishable key and secret key into `.env.local` (or your host's env settings; `supabase status` prints these as `PUBLISHABLE_KEY` and `SECRET_KEY`). Set `NEXT_PUBLIC_SITE_URL` to your public HTTPS origin — it is used in metadata, auth email redirects, sitemap/robots and API docs. Optionally set `VOTE_HASH_PEPPER` to a long random server-only secret. Never expose the secret key or pepper to the browser. Without the secret key, trusted voting and owner image uploads are unavailable and `/api/v1` returns `503`.
5. In **Authentication → URL Configuration**, add `https://your-domain.com/**` (at minimum `/auth/callback`) to the redirect allow-list. Configure custom SMTP / a verified sender for reliable password-reset delivery; hosted default email limits are not suitable for production.
6. The `media` and `server-media` Storage buckets are created by the migrations (`server-media` is created by #8 for validated, re-encoded owner banner/icon uploads: public read, `image/webp` only, 5 MB limit, no client write policies). If bucket creation is restricted in your plan, create both as public buckets and re-run the relevant storage policy sections. Owner image uploads require the `sharp` dependency (already in `package.json`) and the Node.js runtime for `/api/uploads/server-image`; the route stores files with the server-only secret key.
7. Server owners get their API key for the optional HTTP pull/claim API from **Manage servers → Edit listing → Server API key** (admins can also view it at **Admin → Servers → [server] → Server API key**). Keys live in the private `server_api_keys` table. If a key is exposed, replace it directly in the Supabase dashboard/SQL as an admin-side database operation (there is no rotation button in the UI), then notify the owner; the old key stops working immediately.
8. For native Votifier push, no extra environment variables are required. The listing owner installs a Votifier-compatible listener mod on their Hytale server, opens its TCP port (default 8192), then configures **Manage servers → Edit listing → Votifier vote push** with the listener host, port, protocol and either a generated V2 token (recommended) or V1 RSA public key. Admins can also do this from **Admin → Servers → [server] → Votifier vote push**. Ensure the deployment runs on the Node.js runtime and can make outbound TCP connections to listener ports. See the Votifier section above and `/votifier-setup`.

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
  migrations/                  Schema, RLS, RPCs, Storage policies, private API keys, pg_cron reset, Votifier configs/deliveries, server FAQs and server-media bucket
  seed.sql                     Fresh-project admin bootstrap + starter content
src/
  app/
    actions/                   Server actions: auth, trusted voting, servers/reviews (admin), self-service own-servers, blog, media, profile
    api/v1/route.ts            Optional HTTP vote-rewards (pull/claim) API (alias at /api)
    api/uploads/server-image/  Authenticated banner/icon upload: validates and re-encodes to WebP, stores in server-media
    admin/                     Admin layout + overview, servers, blog, media, users
    auth/callback, confirm/    Supabase Auth PKCE/token-hash callback routes
    server/[number]/           Detail + vote pages (canonical /server/<number>/<slug>)
    server/_shared/            Server resolution/redirects, metadata, detail + vote views
    server/add/                Legacy /server/add redirect to /manage/servers/add
    manage/                    Signed-in owner dashboard: list/add/edit/remove own server listings (content, FAQ builder, image uploads)
    servers/                   Directory + random server (legacy list routes redirect)
    gamemode/, tag(s)/, versions/, countries/  Taxonomy pages + legacy filter redirects
    blog/[number]/             Numeric article URLs (/blog/<number>/<slug>)
    media/, stats/, help/, help/api/, ... content pages
    layout.tsx, page.tsx, globals.css
  components/                  Header, footer, theme picker, cards, forms (own-server-form.tsx, admin/server-form.tsx, faq-builder.tsx, server-image-field.tsx), admin UI, markdown, etc.
  lib/
    supabase/                  Browser, server (cookies) and service-role clients + env helpers
    data.ts                    All server-side queries (including server FAQs)
    auth.ts                    Cached session + requireUser/requireAdmin
    server-form.ts             Description/slug/FAQ validation, owner image path checks and media cleanup helpers
    image-validation.ts        Server-only sharp validation/re-encoding for uploaded banner/icon images
    upload.ts                  Browser Storage upload helpers (media bucket + server image upload route)
    votifier.ts                Server-only Votifier v2/v1 sender + SSRF validation
    votifier-delivery.ts       Post-vote push, delivery audit + last status update
    votifier-shared.ts         Client-safe Votifier service name/constants
    constants.ts, utils.ts, types.ts, search-params.ts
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
- Signed-in member adds a server from `/manage/servers/add`: it validates (including max 5 tags, description max 5,000 words with Markdown supported, and FAQ answers from the curated question bank only with 1–500 plain-text characters and up to 20 entries), generates a unique slug from the server name (reserved names and collisions handled automatically; no slug input), publishes immediately with `owner_id` set, shows in the directory, and can be edited/removed only by that member or an admin; the UI prevents selecting a 6th tag, while server actions and the DB check constraint reject >5 tags.
- Owner banner/icon uploads: PNG, JPEG, WebP and GIF files up to 5 MB are accepted by `/api/uploads/server-image`, validated by magic bytes and `sharp`, and re-encoded to WebP in the `server-media` bucket under the signed-in user's folder; SVG, animated/multi-page files, oversized dimensions, fake/renamed files and unauthenticated or cross-origin requests are rejected; pasting arbitrary external image URLs into owner fields is rejected; direct client inserts/updates/deletes on the `server-media` bucket are blocked by RLS (public read only, uploads use the server-only secret-key client).
- Owner edits a listing from `/manage/servers/[id]`: fields survive a validation error; editing preserves site-maintained version/status/player counts/max players/uptime (owner form has no inputs for them and forged form fields are ignored); renaming the server regenerates the slug; FAQ entries can be added, edited or removed and the public server page shows the FAQ section plus FAQPage JSON-LD only when at least one entry exists; can configure Votifier push (V2 token or V1 RSA public key) and copy the server API key without admin help; non-owners get 404. Direct REST writes to `server_faqs` as a regular user are rejected by RLS; public FAQ rows are readable only while the parent server is published.
- Admin create/edit server with real Storage uploads for banner & icon (same validated upload route) and auto-generated slug; admin can still edit site-maintained version/status/players/max players/uptime, publish/feature/sponsor flags and the FAQ builder; the new listing is visible publicly; the admin edit page shows the server's private API key and there is no rotation button; existing seeded listings with >5 tags no longer exist after the tags migration.
- Admin create a blog article with required excerpt and Markdown preview; public article renders; admin add a media asset; public gallery filter/lightbox/download and download counter work.
- Public API: invalid key returns `401`; check status flows `0 → 1 → 2`; claim POST returns `1`; GET with `action=post` still works; voters/votes lists return JSON and HTML; server detail JSON includes all documented fields; malformed parameters return `400`; reporting responses send `Cache-Control: public, max-age=180`; claims and errors send `no-store`; with `SUPABASE_SECRET_KEY` missing, `/api/v1` returns `503` with `{ "error": "The public API is temporarily unavailable." }`.
- Votifier push: as the listing owner, configure a server in Manage servers → Edit listing with a V2 or V1 listener (a local mock listener using the test-only escape hatch, or a public test listener), cast a vote, confirm the vote response is immediate, V2 frame/signature/ack or V1 RSA-decrypted plaintext is correct, and `votifier_deliveries` plus `server_votifier_configs.last_status/last_error/last_attempt_at` update and show on the edit page. An unreachable or disabled listener must not fail the vote. Confirm `server_votifier_configs` and `votifier_deliveries` are unreadable by `anon`/regular users via direct REST, manageable/readable by an admin via RLS and fully accessible to `service_role`; private/loopback targets and ports below 1024 are rejected without the test-only escape hatch.
- API key: owner sees only their own key in Manage servers → Edit listing; regular users cannot read another server's key from the browser or direct REST; admin can view any key in Admin.
- Monthly reset: set a server's `monthly_votes` and `total_votes`, invoke `reset_monthly_votes_service()` in a test context or wait for the `pg_cron` job, and confirm only `monthly_votes` is zeroed while `total_votes` and the `votes` rows remain.
- Theme picker: all 35 themes listed, switching applies instantly, persists across reload, and “Follow system” clears storage and returns to CMYK/Night; `npm run lint`, `npm run typecheck` and `npm run build` all pass.

> Hytale and associated Hytale images are copyright of Hypixel Studios. This project is an independent fan directory and is not affiliated with or endorsed by Hypixel Studios.
