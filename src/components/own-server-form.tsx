"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Save,
  Settings2,
  Share2,
  Sparkles,
  Tags,
} from "lucide-react";
import { saveOwnServerAction } from "@/app/actions/own-servers";
import { CopyTextButton } from "@/components/copy-text-button";
import { SubmitButton } from "@/components/submit-button";
import { TagIcon } from "@/components/tag-icon";
import { VotifierSettings } from "@/components/votifier-settings";
import { COUNTRIES, EXTRA_TAGS, GAMEMODES, VERSIONS } from "@/lib/constants";
import type { ActionState, AdminServer } from "@/lib/types";
import { serverPath, slugify } from "@/lib/utils";

const initialState: ActionState = {};
const ALL_TAGS = [...GAMEMODES, ...EXTRA_TAGS];

type OwnerFields = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  banner_url: string;
  icon_url: string;
  ip: string;
  port: string;
  country_code: string;
  version: string;
  status: string;
  uptime: string;
  players_online: string;
  max_players: string;
  website_url: string;
  discord_url: string;
  youtube_url: string;
  twitter_url: string;
  video_url: string;
  faq_enabled: boolean;
};

function initialFields(server?: AdminServer | null): OwnerFields {
  return {
    name: server?.name ?? "",
    slug: server?.slug ?? "",
    tagline: server?.tagline ?? "",
    description: server?.description ?? "",
    banner_url: server?.banner_url ?? "",
    icon_url: server?.icon_url ?? "",
    ip: server?.ip ?? "",
    port: server?.port != null ? String(server.port) : "",
    country_code: server?.country_code ?? "US",
    version: server?.version ?? VERSIONS[0],
    status: server?.status ?? "online",
    uptime: server ? String(server.uptime) : "100",
    players_online: server ? String(server.players_online) : "0",
    max_players: server ? String(server.max_players) : "100",
    website_url: server?.website_url ?? "",
    discord_url: server?.discord_url ?? "",
    youtube_url: server?.youtube_url ?? "",
    twitter_url: server?.twitter_url ?? "",
    video_url: server?.video_url ?? "",
    faq_enabled: server ? server.faq_enabled : true,
  };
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
        <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">{icon}</span>
        <div>
          <h2 className="font-display text-xl font-extrabold leading-tight">{title}</h2>
          {description && <p className="mt-1 text-xs leading-relaxed text-base-content/55">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function OwnServerForm({ server }: { server?: AdminServer | null }) {
  const [state, formAction] = useActionState(saveOwnServerAction, initialState);
  const [fields, setFields] = useState<OwnerFields>(() => initialFields(server));
  const [slugTouched, setSlugTouched] = useState(Boolean(server));
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set(server?.tags ?? ["survival"]));
  const editing = Boolean(server);
  const fieldErrors = state.fieldErrors ?? {};

  function setField<K extends keyof OwnerFields>(key: K, value: OwnerFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function toggleTag(tagSlug: string, checked: boolean) {
    setSelectedTags((current) => {
      const next = new Set(current);
      if (checked) next.add(tagSlug);
      else next.delete(tagSlug);
      return next;
    });
  }

  return (
    <form action={formAction} className="space-y-5">
      {server && <input type="hidden" name="id" value={server.id} />}

      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/manage/servers" className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to my servers
        </Link>
        <div className="flex items-center gap-2">
          {server && (
            <Link href={serverPath(server)} target="_blank" className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
              View live page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Saving server…">
            <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save changes" : "Publish listing"}
          </SubmitButton>
        </div>
      </div>

      <FormSection
        icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
        title="Basic information"
        description="What players see on the directory and server page. Markdown is supported in the description."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Server name <span className="text-error">*</span>
            </span>
            <input
              type="text"
              name="name"
              required
              minLength={2}
              maxLength={60}
              value={fields.name}
              onChange={(event) => {
                const name = event.target.value;
                setFields((current) => ({
                  ...current,
                  name,
                  ...(!editing && !slugTouched ? { slug: slugify(name) } : {}),
                }));
              }}
              placeholder="e.g. Histatu Network"
              className="input input-bordered w-full rounded-xl font-semibold"
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              URL slug <span className="text-error">*</span>
            </span>
            <input
              type="text"
              name="slug"
              required
              maxLength={80}
              value={fields.slug}
              onChange={(event) => {
                setSlugTouched(true);
                setField("slug", slugify(event.target.value));
              }}
              placeholder="histatu-network"
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
            />
            <span className="mt-1.5 block text-xs text-base-content/50">
              /server/{server?.server_number ?? "<number>"}/{fields.slug || "your-server"}
            </span>
          </label>
        </div>

        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">
            Tagline <span className="text-error">*</span>
          </span>
          <textarea
            name="tagline"
            required
            rows={2}
            minLength={4}
            maxLength={280}
            value={fields.tagline}
            onChange={(event) => setField("tagline", event.target.value)}
            placeholder="A short summary shown on cards and search results."
            className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">4–280 characters. Keep it under ~180 for the cleanest cards.</span>
        </label>

        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">Description</span>
          <textarea
            name="description"
            rows={10}
            value={fields.description}
            onChange={(event) => setField("description", event.target.value)}
            placeholder={"## About the server\n\nTell players what your server offers...\n\n### Features\n- Custom bosses\n- Player economy"}
            className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">Markdown supported: headings, lists, bold, links, quotes and tables.</span>
        </label>
      </FormSection>

      <FormSection
        icon={<ImageIcon className="h-5 w-5" aria-hidden="true" />}
        title="Banner & icon"
        description="Paste direct image URLs. Leave either blank to use a branded gradient fallback."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Banner image URL</span>
            <input
              type="text"
              name="banner_url"
              value={fields.banner_url}
              onChange={(event) => setField("banner_url", event.target.value)}
              placeholder="https://example.com/banner.png"
              className="input input-bordered w-full rounded-xl text-sm"
            />
            <span className="mt-1.5 block text-xs text-base-content/50">
              Shown as a 468×60 strip on listings. Wide images at least 1600×500 work best.
            </span>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Icon image URL</span>
            <input
              type="text"
              name="icon_url"
              value={fields.icon_url}
              onChange={(event) => setField("icon_url", event.target.value)}
              placeholder="https://example.com/icon.png"
              className="input input-bordered w-full rounded-xl text-sm"
            />
            <span className="mt-1.5 block text-xs text-base-content/50">Square image, recommended 512×512.</span>
          </label>
        </div>
      </FormSection>

      <FormSection
        icon={<Settings2 className="h-5 w-5" aria-hidden="true" />}
        title="Connection & status"
        description="The join address and the listing snapshot players see. Player counts and status are not live server queries."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="form-control block lg:col-span-2">
            <span className="mb-2 block text-sm font-bold">
              Hostname or IP <span className="text-error">*</span>
            </span>
            <input
              type="text"
              name="ip"
              required
              value={fields.ip}
              onChange={(event) => setField("ip", event.target.value)}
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
              value={fields.port}
              onChange={(event) => setField("port", event.target.value)}
              placeholder="5520"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Country <span className="text-error">*</span>
            </span>
            <select
              name="country_code"
              required
              value={fields.country_code}
              onChange={(event) => setField("country_code", event.target.value)}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name} ({country.code})
                </option>
              ))}
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Hytale version <span className="text-error">*</span>
            </span>
            <select
              name="version"
              required
              value={fields.version}
              onChange={(event) => setField("version", event.target.value)}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
              {VERSIONS.map((version) => (
                <option key={version} value={version}>
                  {version}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Status <span className="text-error">*</span>
            </span>
            <select
              name="status"
              required
              value={fields.status}
              onChange={(event) => setField("status", event.target.value)}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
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
              value={fields.uptime}
              onChange={(event) => setField("uptime", event.target.value)}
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
              max={100000}
              value={fields.players_online}
              onChange={(event) => setField("players_online", event.target.value)}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Maximum players</span>
            <input
              type="number"
              name="max_players"
              min={1}
              max={100000}
              value={fields.max_players}
              onChange={(event) => setField("max_players", event.target.value)}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>
      </FormSection>

      <FormSection
        icon={<Tags className="h-5 w-5" aria-hidden="true" />}
        title="Gamemodes & tags"
        description="Select at least one, up to 5. These power the directory filters and related servers."
      >
        {selectedTags.size > 5 ? (
          <p className="mb-3 text-xs font-semibold text-error">
            {selectedTags.size}/5 selected — remove {selectedTags.size - 5} tag{selectedTags.size - 5 === 1 ? "" : "s"} to get down to the limit.
          </p>
        ) : (
          <p className="mb-3 text-xs font-semibold text-base-content/55">{selectedTags.size}/5 selected</p>
        )}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_TAGS.map((tag) => {
            const active = selectedTags.has(tag.slug);
            const atLimit = selectedTags.size >= 5 && !active;
            return (
              <label
                key={tag.slug}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-base-content/10 px-3 py-2.5 text-xs font-bold transition-colors hover:border-primary/40 has-[:checked]:border-primary/55 has-[:checked]:bg-primary/10 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-base-100"
              >
                <input
                  type="checkbox"
                  name="tags"
                  value={tag.slug}
                  checked={active}
                  disabled={atLimit}
                  onChange={(event) => toggleTag(tag.slug, event.target.checked)}
                  className="peer sr-only"
                />
                <TagIcon name={tag.icon} className="h-4 w-4 opacity-65" />
                <span>{tag.name}</span>
                <Check className="ml-auto h-3.5 w-3.5 text-primary opacity-0 peer-checked:opacity-100" aria-hidden="true" />
              </label>
            );
          })}
        </div>
      </FormSection>

      <FormSection
        icon={<Share2 className="h-5 w-5" aria-hidden="true" />}
        title="Links & media"
        description="Optional links shown on your server page. Use full http(s) URLs."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { name: "website_url" as const, label: "Website", placeholder: "https://example.net", icon: Globe },
            { name: "discord_url" as const, label: "Discord invite", placeholder: "https://discord.gg/…", icon: Share2 },
            { name: "youtube_url" as const, label: "YouTube channel", placeholder: "https://youtube.com/@…", icon: Share2 },
            { name: "twitter_url" as const, label: "X / Twitter", placeholder: "https://x.com/…", icon: Share2 },
          ].map((field) => (
            <label key={field.name} className="form-control block">
              <span className="mb-2 block text-sm font-bold">{field.label}</span>
              <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
                <field.icon className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
                <input
                  type="url"
                  name={field.name}
                  value={fields[field.name]}
                  onChange={(event) => setField(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  className="grow bg-transparent text-sm outline-none"
                />
              </span>
            </label>
          ))}
        </div>
        <label className="form-control mt-4 block">
          <span className="mb-2 block text-sm font-bold">
            Gameplay video URL <span className="font-normal text-base-content/45">(YouTube)</span>
          </span>
          <input
            type="url"
            name="video_url"
            value={fields.video_url}
            onChange={(event) => setField("video_url", event.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className="input input-bordered w-full rounded-xl text-sm"
          />
        </label>
      </FormSection>

      <section className="surface rounded-3xl p-5 sm:p-7">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="faq_enabled"
            checked={fields.faq_enabled}
            onChange={(event) => setField("faq_enabled", event.target.checked)}
            className="checkbox checkbox-primary checkbox-sm mt-0.5 rounded-md"
          />
          <span>
            <span className="block text-sm font-extrabold">Show generated FAQ section</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-base-content/55">
              Adds a short FAQ to your server page based on the listing details and joins it to FAQ structured data.
            </span>
          </span>
        </label>
      </section>

      <VotifierSettings config={server?.votifier_config ?? null} fieldErrors={fieldErrors} />

      {server && (
        <section className="surface rounded-3xl p-5 sm:p-7">
          <div className="mb-5 flex items-start gap-3">
            <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold leading-tight">Server API key</h2>
              <p className="mt-1 text-xs leading-relaxed text-base-content/55">
                Optional HTTP pull/claim API for hosts that cannot open a Votifier listener port. Used
                by scripts or plugins to check and claim votes and fetch voter lists.
              </p>
            </div>
          </div>
          {server.api_key ? (
            <>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-base-content/10 bg-base-200/50 p-3">
                <code className="min-w-0 flex-1 truncate font-mono text-xs font-bold">{server.api_key}</code>
                <CopyTextButton
                  value={server.api_key}
                  label="Copy key"
                  copiedLabel="Copied key"
                  size="xs"
                  className="rounded-lg"
                />
                <Link href="/help/api" target="_blank" className="btn btn-ghost btn-xs gap-1 rounded-lg font-bold">
                  API docs <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-[11px] text-base-content/50">
                Keep this key private. Anyone with the key can read your server&apos;s vote data and
                mark votes as claimed.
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
        </section>
      )}

      <div className="surface-soft rounded-2xl p-5 text-xs leading-relaxed text-base-content/65">
        Changes are public as soon as you save. Site administrators can still edit, unpublish or remove
        listings that break the rules. Featured and sponsored labels are managed by the site team.
        Votifier vote push is configured above; after saving a new listing, your server API key is available on its
        Edit page.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <Link href="/manage/servers" className="btn btn-ghost rounded-xl font-bold">
          Cancel
        </Link>
        <SubmitButton className="btn-primary rounded-xl px-7 font-bold" pendingText="Saving server…">
          <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save changes" : "Publish listing"}
        </SubmitButton>
      </div>
    </form>
  );
}
