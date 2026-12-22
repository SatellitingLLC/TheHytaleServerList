"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  MapPin,
  RadioTower,
  RefreshCw,
  Save,
  Settings2,
  Share2,
  Sparkles,
  Tags,
  Image as ImageIcon,
} from "lucide-react";
import { saveServerAction } from "@/app/actions/servers";
import { ImageUrlField } from "@/components/admin/image-url-field";
import { CopyTextButton } from "@/components/copy-text-button";
import { SubmitButton } from "@/components/submit-button";
import { TagIcon } from "@/components/tag-icon";
import { COUNTRIES, EXTRA_TAGS, GAMEMODES, VERSIONS } from "@/lib/constants";
import type { ActionState, AdminServer } from "@/lib/types";
import { serverPath, slugify } from "@/lib/utils";
import {
  VOTIFIER_DEFAULT_PORT,
  VOTIFIER_SERVICE_NAME,
  type VotifierProtocol,
} from "@/lib/votifier-shared";

const initialState: ActionState = {};
const ALL_TAGS = [...GAMEMODES, ...EXTRA_TAGS];

function formatUtcTimestamp(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

function generateVotifierTokenValue() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function FormSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="icon-tile shrink-0 h-10 w-10 rounded-xl">{icon}</span>
        <div>
          <h2 className="font-display text-xl font-extrabold leading-tight">{title}</h2>
          {description && <p className="mt-1 text-xs leading-relaxed text-base-content/55">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function ServerForm({ server }: { server?: AdminServer | null }) {
  const [state, formAction] = useActionState(saveServerAction, initialState);
  const [slug, setSlug] = useState(server?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(server));
  const selectedTags = new Set(server?.tags ?? ["survival"]);
  const editing = Boolean(server);

  const votifierConfig = server?.votifier_config ?? null;
  const [votifierEnabled, setVotifierEnabled] = useState(votifierConfig?.enabled ?? false);
  const [votifierProtocol, setVotifierProtocol] = useState<VotifierProtocol>(
    votifierConfig?.protocol === "v1" ? "v1" : "v2",
  );
  const [votifierToken, setVotifierToken] = useState(votifierConfig?.token ?? "");
  const [votifierPublicKey, setVotifierPublicKey] = useState(votifierConfig?.public_key ?? "");
  const [showVotifierToken, setShowVotifierToken] = useState(false);
  const fieldErrors = state.fieldErrors ?? {};
  const votifierLastAttempt = formatUtcTimestamp(votifierConfig?.last_attempt_at);

  function handleGenerateVotifierToken() {
    setVotifierToken(generateVotifierTokenValue());
    setShowVotifierToken(true);
  }

  return (
    <form action={formAction} className="space-y-5">
      {server && <input type="hidden" name="id" value={server.id} />}
      {server && <input type="hidden" name="server_number" value={server.server_number} />}

      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/servers" className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to servers
        </Link>
        <div className="flex items-center gap-2">
          {server && (
            <Link href={serverPath(server)} target="_blank" className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
              View live page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Saving server…">
            <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save changes" : "Create server"}
          </SubmitButton>
        </div>
      </div>

      <FormSection icon={<Sparkles className="h-5 w-5" aria-hidden="true" />} title="Basic information" description="The name, tagline and story players see on the directory and detail page. Markdown is supported in the description.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Server name <span className="text-error">*</span></span>
            <input
              type="text"
              name="name"
              required
              minLength={2}
              maxLength={60}
              defaultValue={server?.name ?? ""}
              onChange={(event) => {
                if (!editing && !slugTouched) setSlug(slugify(event.target.value));
              }}
              placeholder="e.g. Histatu Network"
              className="input input-bordered w-full rounded-xl font-semibold"
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">URL slug <span className="text-error">*</span></span>
            <input
              type="text"
              name="slug"
              required
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="histatu-network"
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
            />
            <span className="mt-1.5 block text-xs text-base-content/50">
              /server/{server?.server_number ?? "<number>"}/{slug || "your-server"}
            </span>
          </label>
        </div>

        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">Tagline <span className="text-error">*</span></span>
          <textarea
            name="tagline"
            required
            rows={2}
            minLength={4}
            maxLength={280}
            defaultValue={server?.tagline ?? ""}
            placeholder="A short, punchy summary shown on cards and search results."
            className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">4–280 characters. Keep it under ~180 for the cleanest cards.</span>
        </label>

        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">Description</span>
          <textarea
            name="description"
            rows={12}
            defaultValue={server?.description ?? ""}
            placeholder={"## About the server\n\nTell players what makes this world special...\n\n### Features\n- Custom bosses\n- Player economy"}
            className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">Markdown supported: headings, lists, bold, links, quotes and tables.</span>
        </label>
      </FormSection>

      <FormSection icon={<ImageIcon className="h-5 w-5" aria-hidden="true" />} title="Banner & icon" description="Every listing supports both a wide banner (shown as a compact 468×60 strip on cards and the server page header) and a square icon. Leave either blank to use a branded gradient fallback.">
        <div className="space-y-6">
          <ImageUrlField
            name="banner_url"
            label="Server banner"
            defaultValue={server?.banner_url}
            aspect="banner"
            folder="servers"
            placeholder="/servers/banners/example.webp or https://…"
            hint="Displayed at 468×60 on listing cards and the server page header. Uploads stay flexible; 1600×500 or larger is recommended for sharp banners."
          />
          <ImageUrlField
            name="icon_url"
            label="Server icon"
            defaultValue={server?.icon_url}
            aspect="icon"
            folder="servers"
            placeholder="/servers/icons/example.webp or https://…"
            hint="Recommended 512×512 square. Shown in sidebar cards, reviews and votes."
          />
        </div>
      </FormSection>

      <FormSection icon={<Settings2 className="h-5 w-5" aria-hidden="true" />} title="Connection & status" description="Technical details for connecting and how the server currently appears in the directory.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="form-control block lg:col-span-2">
            <span className="mb-2 block text-sm font-bold">Hostname or IP <span className="text-error">*</span></span>
            <input
              type="text"
              name="ip"
              required
              defaultValue={server?.ip ?? ""}
              placeholder="play.example.net"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
              spellCheck={false}
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Port</span>
            <input
              type="number"
              name="port"
              min={1}
              max={65535}
              defaultValue={server?.port ?? ""}
              placeholder="5520"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Country <span className="text-error">*</span></span>
            <select name="country_code" required defaultValue={server?.country_code ?? "US"} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name} ({country.code})
                </option>
              ))}
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Hytale version <span className="text-error">*</span></span>
            <select name="version" required defaultValue={server?.version ?? "0.8.3"} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              {VERSIONS.map((version) => (
                <option key={version} value={version}>
                  {version}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Status <span className="text-error">*</span></span>
            <select name="status" required defaultValue={server?.status ?? "online"} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Uptime %</span>
            <input
              type="number"
              name="uptime"
              min={0}
              max={100}
              step="0.01"
              defaultValue={server?.uptime ?? 100}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Players online</span>
            <input
              type="number"
              name="players_online"
              min={0}
              defaultValue={server?.players_online ?? 0}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Maximum players</span>
            <input
              type="number"
              name="max_players"
              min={1}
              defaultValue={server?.max_players ?? 100}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>
      </FormSection>

      <FormSection icon={<Tags className="h-5 w-5" aria-hidden="true" />} title="Gamemodes & tags" description="Select at least one. These power the directory filters and related servers.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_TAGS.map((tag) => {
            const active = selectedTags.has(tag.slug);
            return (
              <label
                key={tag.slug}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-base-content/10 px-3 py-2.5 text-xs font-bold transition-colors hover:border-primary/40 has-[:checked]:border-primary/55 has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-base-100"
              >
                <input type="checkbox" name="tags" value={tag.slug} defaultChecked={active} className="peer sr-only" />
                <TagIcon name={tag.icon} className="h-4 w-4 opacity-65" />
                <span>{tag.name}</span>
                <Check className="ml-auto h-3.5 w-3.5 text-primary opacity-0 peer-checked:opacity-100" aria-hidden="true" />
              </label>
            );
          })}
        </div>
      </FormSection>

      <FormSection icon={<Share2 className="h-5 w-5" aria-hidden="true" />} title="Links & media" description="Optional links shown on the detail page. Use full https:// URLs.">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { name: "website_url", label: "Website", placeholder: "https://example.net", icon: Globe, value: server?.website_url },
            { name: "discord_url", label: "Discord invite", placeholder: "https://discord.gg/…", icon: Share2, value: server?.discord_url },
            { name: "youtube_url", label: "YouTube channel", placeholder: "https://youtube.com/@…", icon: Share2, value: server?.youtube_url },
            { name: "twitter_url", label: "X / Twitter", placeholder: "https://x.com/…", icon: Share2, value: server?.twitter_url },
          ].map((field) => (
            <label key={field.name} className="form-control block">
              <span className="mb-2 block text-sm font-bold">{field.label}</span>
              <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
                <field.icon className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
                <input
                  type="url"
                  name={field.name}
                  defaultValue={field.value ?? ""}
                  placeholder={field.placeholder}
                  className="grow bg-transparent text-sm outline-none"
                />
              </span>
            </label>
          ))}
        </div>
        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">Gameplay video URL <span className="font-normal text-base-content/45">(YouTube)</span></span>
          <input
            type="url"
            name="video_url"
            defaultValue={server?.video_url ?? ""}
            placeholder="https://www.youtube.com/watch?v=…"
            className="input input-bordered w-full rounded-xl text-sm"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">A YouTube link is embedded as a responsive video on the server page.</span>
        </label>
      </FormSection>

      <FormSection icon={<MapPin className="h-5 w-5" aria-hidden="true" />} title="Visibility & flags" description="Drafts stay hidden from the public directory. Featured and sponsored placements are always labelled.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "published", label: "Published", hint: "Visible to everyone in the directory", checked: server ? server.published : true },
            { name: "featured", label: "Featured", hint: "Eligible for the community spotlight on the partners page", checked: server?.featured ?? false },
            { name: "sponsored", label: "Sponsored", hint: "Shows a clearly labelled Sponsored badge", checked: server?.sponsored ?? false },
            { name: "faq_enabled", label: "FAQ section", hint: "Show generated FAQ and FAQPage structured data", checked: server ? server.faq_enabled : true },
          ].map((flag) => (
            <label key={flag.name} className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-base-content/10 p-4 has-[:checked]:border-primary/45 has-[:checked]:bg-primary/8">
              <span>
                <span className="block text-sm font-extrabold">{flag.label}</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-base-content/50">{flag.hint}</span>
              </span>
              <input type="checkbox" name={flag.name} defaultChecked={flag.checked} className="toggle toggle-primary toggle-sm shrink-0" />
            </label>
          ))}
        </div>
      </FormSection>

      <FormSection icon={<RadioTower className="h-5 w-5" aria-hidden="true" />} title="Votifier vote push" description="Push successful votes directly to a Votifier-compatible listener on your Hytale server. V2 (token + HMAC) is recommended; V1 (RSA) is legacy. Leave disabled to skip pushing.">
        <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-base-content/10 p-4 has-[:checked]:border-primary/45 has-[:checked]:bg-primary/8">
          <span>
            <span className="block text-sm font-extrabold">Enable Votifier vote push</span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-base-content/50">
              Each successful vote is pushed once, after the voter gets their confirmation. Push failures never affect the vote itself.
            </span>
          </span>
          <input
            type="checkbox"
            name="votifier_enabled"
            checked={votifierEnabled}
            onChange={(event) => setVotifierEnabled(event.target.checked)}
            className="toggle toggle-primary toggle-sm shrink-0"
          />
        </label>

        <div className={votifierEnabled ? "mt-4 space-y-4" : "hidden"}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="form-control block lg:col-span-2">
              <span className="mb-2 block text-sm font-bold">Listener hostname or IP <span className="text-error">*</span></span>
              <input
                type="text"
                name="votifier_host"
                defaultValue={votifierConfig?.host ?? ""}
                placeholder="play.example.com"
                className="input input-bordered w-full rounded-xl font-mono text-sm"
                spellCheck={false}
              />
              <span className="mt-1.5 block text-xs text-base-content/50">
                Public address of the machine running your Votifier listener — separate from the game port. Private, loopback and reserved addresses are rejected at delivery.
              </span>
              {fieldErrors.votifier_host && <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_host}</span>}
            </label>
            <label className="form-control block">
              <span className="mb-2 block text-sm font-bold">Protocol <span className="text-error">*</span></span>
              <select
                name="votifier_protocol"
                value={votifierProtocol}
                onChange={(event) => setVotifierProtocol(event.target.value === "v1" ? "v1" : "v2")}
                className="select select-bordered w-full rounded-xl text-sm font-semibold"
              >
                <option value="v2">V2 — token / HMAC (recommended)</option>
                <option value="v1">V1 — RSA public key (legacy)</option>
              </select>
              {fieldErrors.votifier_protocol && <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_protocol}</span>}
            </label>
            <label className="form-control block">
              <span className="mb-2 block text-sm font-bold">Listener port <span className="text-error">*</span></span>
              <input
                type="number"
                name="votifier_port"
                min={1}
                max={65535}
                defaultValue={votifierConfig?.port ?? VOTIFIER_DEFAULT_PORT}
                placeholder="8192"
                className="input input-bordered w-full rounded-xl font-mono text-sm"
              />
              <span className="mt-1.5 block text-xs text-base-content/50">Default 8192. Ports below 1024 are rejected when sending.</span>
              {fieldErrors.votifier_port && <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_port}</span>}
            </label>
          </div>

          <div className="rounded-2xl border border-base-content/10 bg-base-200/50 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Service name</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 break-all font-mono text-xs font-bold">{VOTIFIER_SERVICE_NAME}</code>
              <CopyTextButton value={VOTIFIER_SERVICE_NAME} label="Copy service name" copiedLabel="Copied" size="xs" className="rounded-lg" />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-base-content/50">
              Use this exact name as the token key in your V2 listener config and as the service name in V1 vote packets.{" "}
              <Link href="/votifier-setup" target="_blank" className="font-bold text-primary hover:underline">
                Setup guide
              </Link>
            </p>
          </div>

          {votifierProtocol === "v2" ? (
            <div>
              <label className="form-control block">
                <span className="mb-2 block text-sm font-bold">
                  V2 token (shared secret) {votifierEnabled && <span className="text-error">*</span>}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="input input-bordered flex min-w-0 flex-1 items-center gap-2 rounded-xl">
                    <input
                      type={showVotifierToken ? "text" : "password"}
                      name="votifier_token"
                      value={votifierToken}
                      onChange={(event) => setVotifierToken(event.target.value)}
                      minLength={16}
                      maxLength={512}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="Generate or paste a shared token (16+ characters)"
                      className="grow bg-transparent font-mono text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowVotifierToken((visible) => !visible)}
                      className="btn btn-ghost btn-xs rounded-lg px-1.5"
                      aria-label={showVotifierToken ? "Hide Votifier token" : "Show Votifier token"}
                      title={showVotifierToken ? "Hide token" : "Show token"}
                    >
                      {showVotifierToken ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={handleGenerateVotifierToken}
                    className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Generate
                  </button>
                  <CopyTextButton value={votifierToken} label="Copy token" copiedLabel="Copied token" size="sm" className="rounded-xl" />
                </div>
                {fieldErrors.votifier_token && <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_token}</span>}
              </label>
              <p className="mt-1.5 text-xs leading-relaxed text-base-content/50">
                Add this token to your listener config under the key <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{VOTIFIER_SERVICE_NAME}</code>{" "}
                (for example <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`{ "Tokens": { "${VOTIFIER_SERVICE_NAME}": "<token>" } }`}</code>). Treat it like a password; it is stored privately and never shown publicly.
              </p>
            </div>
          ) : (
            <div>
              <label className="form-control block">
                <span className="mb-2 block text-sm font-bold">
                  V1 RSA public key {votifierEnabled && <span className="text-error">*</span>}
                </span>
                <textarea
                  name="votifier_public_key"
                  rows={4}
                  value={votifierPublicKey}
                  onChange={(event) => setVotifierPublicKey(event.target.value)}
                  spellCheck={false}
                  placeholder={"-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"}
                  className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed"
                />
                {fieldErrors.votifier_public_key && <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_public_key}</span>}
              </label>
              <p className="mt-1.5 text-xs leading-relaxed text-base-content/50">
                Paste the contents of <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">mods/HSL_Votifier/rsa/public.key</code>{" "}
                (PEM or bare base64; RSA 2048-bit or stronger). V1 has no token and no delivery acknowledgement — use V2 whenever your listener supports it.
              </p>
            </div>
          )}
        </div>

        {votifierConfig && (votifierConfig.last_status || votifierConfig.last_attempt_at || votifierConfig.last_error) && (
          <div className="mt-4 rounded-2xl border border-base-content/10 bg-base-200/50 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Last delivery</span>
              {votifierConfig.last_status === "ok" && <span className="badge badge-success badge-sm font-bold">ok</span>}
              {votifierConfig.last_status === "error" && <span className="badge badge-error badge-sm font-bold">error</span>}
              {votifierLastAttempt && <span className="text-[11px] text-base-content/55">{votifierLastAttempt}</span>}
            </div>
            {votifierConfig.last_error && (
              <p className="mt-2 break-words rounded-xl bg-error/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-error">
                {votifierConfig.last_error}
              </p>
            )}
            <p className="mt-2 text-[11px] leading-relaxed text-base-content/50">
              Pushes are single-attempt and not retried automatically. Each attempt is recorded in the admin-only delivery audit log.
            </p>
          </div>
        )}

        <p className="mt-3 text-[11px] leading-relaxed text-base-content/50">
          Standard reward path: native Votifier push. If you also use the optional HTTP pull/claim API, pick only one reward path per server to avoid double rewards.{" "}
          <Link href="/votifier-setup" target="_blank" className="font-bold text-primary hover:underline">
            Read the setup guide
          </Link>
        </p>
      </FormSection>

      {server && (
        <FormSection icon={<KeyRound className="h-5 w-5" aria-hidden="true" />} title="Server API key" description="Optional HTTP pull/claim API for owners who cannot open a Votifier listener port. Used by scripts or plugins to check and claim votes and fetch voter lists.">
          {server.api_key ? (
            <>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-base-content/10 bg-base-200/50 p-3">
                <code className="min-w-0 flex-1 truncate font-mono text-xs font-bold">{server.api_key}</code>
                <CopyTextButton value={server.api_key} label="Copy key" copiedLabel="Copied key" size="xs" className="rounded-lg" />
                <Link href="/help/api" target="_blank" className="btn btn-ghost btn-xs gap-1 rounded-lg font-bold">
                  API docs <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-[11px] text-base-content/50">
                Keep this key private. Anyone with the key can read your server&apos;s vote data and mark votes as claimed.
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-base-content/10 bg-base-200/50 p-3">
              <p className="text-xs font-semibold text-base-content/60">No API key is available for this server yet.</p>
              <Link href="/help/api" target="_blank" className="btn btn-ghost btn-xs gap-1 rounded-lg font-bold">
                API docs <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          )}
        </FormSection>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <Link href="/admin/servers" className="btn btn-ghost rounded-xl font-bold">
          Cancel
        </Link>
        <SubmitButton className="btn-primary rounded-xl px-7 font-bold" pendingText="Saving server…">
          <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save changes" : "Create server"}
        </SubmitButton>
      </div>
    </form>
  );
}
