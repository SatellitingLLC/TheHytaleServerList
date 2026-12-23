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
import { FaqBuilder } from "@/components/faq-builder";
import { ServerImageField } from "@/components/server-image-field";
import { SubmitButton } from "@/components/submit-button";
import { TagIcon } from "@/components/tag-icon";
import { VotifierSettings } from "@/components/votifier-settings";
import {
  COUNTRIES,
  EXTRA_TAGS,
  GAMEMODES,
  SERVER_DESCRIPTION_MAX_WORDS,
} from "@/lib/constants";
import { countWords } from "@/lib/server-form";
import type { ActionState, AdminServer } from "@/lib/types";
import { cn, serverPath } from "@/lib/utils";

const initialState: ActionState = {};
const ALL_TAGS = [...GAMEMODES, ...EXTRA_TAGS];
const MAX_DESCRIPTION_WORDS_LABEL = SERVER_DESCRIPTION_MAX_WORDS.toLocaleString("en-US");

type OwnerFields = {
  name: string;
  tagline: string;
  description: string;
  banner_url: string;
  icon_url: string;
  ip: string;
  port: string;
  country_code: string;
  website_url: string;
  discord_url: string;
  youtube_url: string;
  twitter_url: string;
  video_url: string;
};

function initialFields(server?: AdminServer | null): OwnerFields {
  return {
    name: server?.name ?? "",
    tagline: server?.tagline ?? "",
    description: server?.description ?? "",
    banner_url: server?.banner_url ?? "",
    icon_url: server?.icon_url ?? "",
    ip: server?.ip ?? "",
    port: server?.port != null ? String(server.port) : "",
    country_code: server?.country_code ?? "US",
    website_url: server?.website_url ?? "",
    discord_url: server?.discord_url ?? "",
    youtube_url: server?.youtube_url ?? "",
    twitter_url: server?.twitter_url ?? "",
    video_url: server?.video_url ?? "",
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
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set(server?.tags ?? ["survival"]));
  const editing = Boolean(server);
  const fieldErrors = state.fieldErrors ?? {};
  const descriptionWords = countWords(fields.description);
  const descriptionTooLong = descriptionWords > SERVER_DESCRIPTION_MAX_WORDS;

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
        description="What players see on the directory and server page. Your listing URL is generated automatically from the server name."
      >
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
            onChange={(event) => setField("name", event.target.value)}
            placeholder="e.g. Histatu Network"
            className="input input-bordered w-full rounded-xl font-semibold"
          />
        </label>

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
            rows={10}
            value={fields.description}
            onChange={(event) => setField("description", event.target.value)}
            aria-invalid={descriptionTooLong || undefined}
            placeholder={"## About the server\n\nTell players what your server offers...\n\n### Features\n- Custom bosses\n- Player economy"}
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

      <FormSection
        icon={<ImageIcon className="h-5 w-5" aria-hidden="true" />}
        title="Banner & icon"
        description="Upload your server banner and icon. Uploads are validated, re-encoded to WebP and stored by the site; leave either empty to use a branded gradient fallback."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <ServerImageField
            name="banner_url"
            label="Banner image"
            kind="banner"
            value={fields.banner_url}
            onChange={(value) => setField("banner_url", value)}
            hint="Shown as a 468×60 strip on listings and the server page header. Wide images at least 1600×500 work best."
          />
          <ServerImageField
            name="icon_url"
            label="Icon image"
            kind="icon"
            value={fields.icon_url}
            onChange={(value) => setField("icon_url", value)}
            hint="Square image shown in cards, reviews and votes. Recommended 512×512."
          />
        </div>
      </FormSection>

      <FormSection
        icon={<Settings2 className="h-5 w-5" aria-hidden="true" />}
        title="Connection"
        description="The join address players use to connect to your server."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_9rem_14rem]">
          <label className="form-control block">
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
        </div>

        <div className="mt-4 rounded-2xl border border-base-content/10 bg-base-200/40 p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/55">
            Managed by the site
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-base-content/65">
            Hytale version, status, players online, max players and uptime are maintained by
            The Hytale Server List and are not entered by owners. These values will come from
            server queries later — they are not live pings yet.
          </p>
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

      <FaqBuilder initialFaqs={server?.faqs ?? []} />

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
        Changes are public as soon as you save. Your listing URL is generated automatically from
        the server name. Site administrators can still edit, unpublish or remove listings that
        break the rules. Featured and sponsored labels are managed by the site team.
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
