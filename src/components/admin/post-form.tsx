"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  CalendarDays,
  Eye,
  FileText,
  Image as ImageIcon,
  PenLine,
  Save,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { savePostAction } from "@/app/actions/blog";
import { ImageUrlField } from "@/components/admin/image-url-field";
import { SubmitButton } from "@/components/submit-button";
import { BLOG_CATEGORIES } from "@/lib/constants";
import type { ActionState, PostRow } from "@/lib/types";
import { cn, estimateReadMinutes, formatDateTime, slugify } from "@/lib/utils";

const initialState: ActionState = {};

function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function PostForm({ post, authorName }: { post?: PostRow | null; authorName: string }) {
  const [state, formAction] = useActionState(savePostAction, initialState);
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [content, setContent] = useState(post?.content ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [preview, setPreview] = useState(false);
  const editing = Boolean(post);

  return (
    <form action={formAction} className="space-y-5">
      {post && <input type="hidden" name="id" value={post.id} />}

      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/blog" className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to articles
        </Link>
        <div className="flex items-center gap-2">
          {post && post.published && (
            <Link href={`/blog/${post.post_number}/${post.slug}`} target="_blank" className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
              <Eye className="h-4 w-4" aria-hidden="true" /> View live
            </Link>
          )}
          <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Saving article…">
            <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save article" : "Create article"}
          </SubmitButton>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          <section className="surface rounded-3xl p-5 sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold leading-tight">Article</h2>
                <p className="mt-1 text-xs text-base-content/65">Write in Markdown. The excerpt appears on cards and in search results.</p>
              </div>
            </div>

            <label className="form-control block">
              <span className="mb-2 block text-sm font-bold">Title <span className="text-error">*</span></span>
              <input
                type="text"
                name="title"
                required
                minLength={4}
                maxLength={160}
                defaultValue={post?.title ?? ""}
                onChange={(event) => {
                  if (!editing && !slugTouched) setSlug(slugify(event.target.value));
                }}
                placeholder="e.g. Hytale Update 5: Everything server owners need to know"
                className="input input-bordered input-lg w-full rounded-2xl font-display text-lg font-bold"
              />
            </label>

            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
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
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  className="input input-bordered w-full rounded-xl font-mono text-sm"
                />
              </label>
              <p className="pb-1 font-mono text-xs text-base-content/65">/blog/{post?.post_number ?? "auto"}/{slug || "your-article"}</p>
            </div>

            <label className="form-control mt-4 block">
              <span className="mb-2 block text-sm font-bold">Excerpt <span className="text-error">*</span></span>
              <textarea
                name="excerpt"
                required
                rows={2}
                minLength={10}
                maxLength={320}
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                placeholder="A one or two sentence summary shown on blog cards and social shares."
                className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
              />
              <span className="mt-1.5 text-right text-[11px] text-base-content/65">{excerpt.length}/320</span>
            </label>

            <div className="mt-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="post-content" className="text-sm font-bold">
                  Content <span className="text-error" aria-hidden="true">*</span>
                  <span className="sr-only"> (required)</span>
                </label>
                <div role="group" aria-label="Content editor mode" className="join surface-soft overflow-hidden rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreview(false)}
                    aria-pressed={!preview}
                    className={cn("btn join-item btn-xs rounded-none border-0 gap-1 font-bold", !preview ? "btn-primary" : "btn-ghost")}
                  >
                    <PenLine className="h-3.5 w-3.5" aria-hidden="true" /> Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreview(true)}
                    aria-pressed={preview}
                    className={cn("btn join-item btn-xs rounded-none border-0 gap-1 font-bold", preview ? "btn-primary" : "btn-ghost")}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Preview
                  </button>
                </div>
              </div>

              <textarea
                id="post-content"
                name="content"
                required
                minLength={100}
                rows={22}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                aria-describedby="post-content-help"
                placeholder={"## Section heading\n\nWrite your article here. Use **bold**, lists, [links](/servers) and > quotes."}
                className={cn("textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed", preview && "hidden")}
              />

              {preview && (
                <div
                  role="region"
                  aria-label="Article preview"
                  className="min-h-[24rem] rounded-2xl border border-base-content/10 bg-base-200/35 p-5"
                >
                  {content.trim() ? (
                    <div className="prose-orbis">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="py-16 text-center text-sm text-base-content/65">Nothing to preview yet — write some Markdown first.</p>
                  )}
                </div>
              )}

              <div id="post-content-help" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-base-content/65">
                <span>{content.trim() ? `${content.trim().split(/\s+/).length} words` : "0 words"}</span>
                <span>Estimated read: {estimateReadMinutes(content || " ")} min</span>
                <span>Markdown with GFM tables supported</span>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="surface rounded-3xl p-5">
            <div className="mb-4 flex items-center gap-2">
              <Settings2 className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold">Publishing</h2>
            </div>

            <div className="space-y-4">
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-base-content/10 p-3.5 has-[:checked]:border-primary/45 has-[:checked]:bg-primary/8">
                <span>
                  <span className="block text-sm font-extrabold">Published</span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-base-content/65">Visible on the public blog when on.</span>
                </span>
                <input type="checkbox" name="published" defaultChecked={post ? post.published : true} className="toggle toggle-primary toggle-sm shrink-0" />
              </label>

              <label className="form-control block">
                <span className="mb-2 block text-sm font-bold">Category</span>
                <select name="category" defaultValue={post?.category ?? "News"} className="select select-bordered w-full rounded-xl text-sm font-semibold">
                  {BLOG_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control block">
                <span className="mb-2 flex items-center gap-1.5 text-sm font-bold">
                  <CalendarDays className="h-3.5 w-3.5 opacity-55" aria-hidden="true" /> Publish date
                </span>
                <input
                  type="datetime-local"
                  name="published_at"
                  defaultValue={toDateTimeLocal(post?.published_at)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
                <span className="mt-1.5 block text-[11px] text-base-content/65">Leave blank to use the current date &amp; time.</span>
              </label>

              <label className="form-control block">
                <span className="mb-2 block text-sm font-bold">Read time (minutes)</span>
                <input
                  type="number"
                  name="read_minutes"
                  min={1}
                  max={60}
                  defaultValue={post?.read_minutes ?? ""}
                  placeholder="Auto from word count"
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </label>
            </div>
          </section>

          <section className="surface rounded-3xl p-5">
            <div className="mb-4 flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold">Cover image</h2>
            </div>
            <ImageUrlField
              name="cover_url"
              label="Cover image"
              defaultValue={post?.cover_url}
              aspect="cover"
              folder="blog"
              placeholder="/blog/cover.png or https://…"
              hint="Recommended 1600×900. Shown on blog cards, the article header and social shares."
            />
          </section>

          <section className="surface-soft rounded-3xl p-5">
            <div className="flex items-start gap-3">
              <span className="icon-tile h-9 w-9 shrink-0 rounded-xl">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold">Admin-only authorship</h2>
                <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                  This article will be published as{" "}
                  <span className="font-bold text-base-content">{authorName}</span> (admin team). Player
                  accounts cannot create or edit blog posts — enforced by database row-level security.
                </p>
                {post && (
                  <p className="mt-2 text-[11px] text-base-content/65">
                    Originally by {post.author_name} · created {formatDateTime(post.created_at)}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <Link href="/admin/blog" className="btn btn-ghost rounded-xl font-bold">
          Cancel
        </Link>
        <SubmitButton className="btn-primary rounded-xl px-7 font-bold" pendingText="Saving article…">
          <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save article" : "Create article"}
        </SubmitButton>
      </div>
    </form>
  );
}
