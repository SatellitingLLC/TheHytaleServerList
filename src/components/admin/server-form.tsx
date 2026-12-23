"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Globe,
  KeyRound,
  MapPin,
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
import { FaqBuilder } from "@/components/faq-builder";
import { VotifierSettings } from "@/components/votifier-settings";
import { SubmitButton } from "@/components/submit-button";
import { TagIcon } from "@/components/tag-icon";
import {
  COUNTRIES,
  EXTRA_TAGS,
  GAMEMODES,
  SERVER_DESCRIPTION_MAX_WORDS,
  VERSIONS,
} from "@/lib/constants";
import { countWords } from "@/lib/server-form";
import type { ActionState, AdminServer } from "@/lib/types";
import { cn, serverPath } from "@/lib/utils";

const initialState: ActionState = {};
const ALL_TAGS = [...GAMEMODES, ...EXTRA_TAGS];
const MAX_DESCRIPTION_WORDS_LABEL = SERVER_DESCRIPTION_MAX_WORDS.toLocaleString("en-US");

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
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set(server?.tags ?? ["survival"]));
  const [description, setDescription] = useState(server?.description ?? "");
  const editing = Boolean(server);
  const descriptionWords = countWords(description);
  const descriptionTooLong = descriptionWords > SERVER_DESCRIPTION_MAX_WORDS;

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
        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Server name <span className="text-error">*</span></span>
          <input
            type="text"
            name="name"
            required
            minLength={2}
            maxLength={60}
            defaultValue={server?.name ?? ""}
            placeholder="e.g. Histatu Network"
            className="input input-bordered w-full rounded-xl font-semibold"
          />
          <span className="mt-1.5 block text-xs text-base-content/50">
            URL slug is generated automatically from the server name.
            {server && (
              <>
                {" "}Current path: <span className="font-mono">{serverPath(server)}</span>.
              </>
            )}
          </span>
        </label>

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
          <span className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold">Description</span>
            <span
              className={cn(
                "text-xs font-semibold tabular-nums",
                descriptionTooLong ? "text-error" : "text-base-content/50",
              )}
            >
              {descriptionWords.toLocaleString("en-US")} / {MAX_DESCRIPTION_WORDS_LABEL} words
            </span>
          </span>
          <textarea
            name="description"
            rows={12}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={descriptionTooLong || undefined}
            placeholder={"## About the server\n\nTell players what makes this world special...\n\n### Features\n- Custom bosses\n- Player economy"}
            className={cn(
              "textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed",
              descriptionTooLong && "textarea-error",
            )}
          />
          <span
            className={cn(
              "mt-1.5 block text-xs",
              descriptionTooLong ? "font-semibold text-error" : "text-base-content/50",
            )}
          >
            Max {MAX_DESCRIPTION_WORDS_LABEL} words. Markdown supported.
          </span>
          {descriptionTooLong && (
            <span className="mt-1 block text-xs font-semibold text-error">
              Description is too long ({MAX_DESCRIPTION_WORDS_LABEL}-word limit). Shorten it before saving.
            </span>
          )}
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
            uploadKind="banner"
            placeholder="/servers/banners/example.webp or https://…"
            hint="Displayed at 468×60 on listing cards and the server page header. 1600×500 or larger is recommended for sharp banners. Uploaded images are validated and re-encoded to WebP."
          />
          <ImageUrlField
            name="icon_url"
            label="Server icon"
            defaultValue={server?.icon_url}
            aspect="icon"
            folder="servers"
            uploadKind="icon"
            placeholder="/servers/icons/example.webp or https://…"
            hint="Recommended 512×512 square. Shown in sidebar cards, reviews and votes. Uploaded images are validated and re-encoded to WebP."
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
              max={100000}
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
              max={100000}
              defaultValue={server?.max_players ?? 100}
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>
      </FormSection>

      <FormSection icon={<Tags className="h-5 w-5" aria-hidden="true" />} title="Gamemodes & tags" description="Select at least one, up to 5. These power the directory filters and related servers.">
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

      <FaqBuilder initialFaqs={server?.faqs ?? []} />

      <FormSection icon={<MapPin className="h-5 w-5" aria-hidden="true" />} title="Visibility & flags" description="Drafts stay hidden from the public directory. Featured and sponsored placements are always labelled.">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { name: "published", label: "Published", hint: "Visible to everyone in the directory", checked: server ? server.published : true },
            { name: "featured", label: "Featured", hint: "Shows a clearly labelled Featured badge on the listing", checked: server?.featured ?? false },
            { name: "sponsored", label: "Sponsored", hint: "Shows a clearly labelled Sponsored badge", checked: server?.sponsored ?? false },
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

      <VotifierSettings config={server?.votifier_config ?? null} fieldErrors={state.fieldErrors ?? {}} />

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
