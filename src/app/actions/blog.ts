"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { BLOG_CATEGORIES } from "@/lib/constants";
import { estimateReadMinutes, slugify } from "@/lib/utils";
import { isSafeImageRef } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

export async function savePostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireAdmin("/admin/blog");
  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const coverUrl = String(formData.get("cover_url") ?? "").trim();
  const category = String(formData.get("category") ?? "News").trim();
  const readMinutesRaw = String(formData.get("read_minutes") ?? "").trim();
  const published = formData.get("published") === "on";
  const publishedAtRaw = String(formData.get("published_at") ?? "").trim();

  if (title.length < 4 || title.length > 160) return { error: "Title must be 4–160 characters." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { error: "Slug may only contain lowercase letters, numbers and single hyphens." };
  if (excerpt.length < 10 || excerpt.length > 320) return { error: "Excerpt must be 10–320 characters." };
  if (content.length < 100) return { error: "Article content must be at least 100 characters." };
  if (coverUrl && !isSafeImageRef(coverUrl)) return { error: "Cover image must be a site path (starting with /) or an http(s) URL." };
  if (!BLOG_CATEGORIES.includes(category)) return { error: "Choose a valid category." };

  const readMinutes = readMinutesRaw ? Number(readMinutesRaw) : estimateReadMinutes(content);
  if (!Number.isInteger(readMinutes) || readMinutes < 1 || readMinutes > 60) {
    return { error: "Read time must be a whole number between 1 and 60 minutes." };
  }

  let publishedAt = new Date().toISOString();
  if (publishedAtRaw) {
    const parsed = new Date(publishedAtRaw);
    if (Number.isNaN(parsed.getTime())) return { error: "Published date is invalid." };
    publishedAt = parsed.toISOString();
  }

  const authorName =
    session.profile?.display_name || session.profile?.username || "Hytale List Admin";

  const payload = {
    slug,
    title,
    excerpt,
    content,
    cover_url: coverUrl || null,
    category,
    author_id: session.user.id,
    author_name: authorName,
    published,
    published_at: publishedAt,
    read_minutes: readMinutes,
  };

  const supabase = await createClient();
  let saved: { post_number: number; slug: string } | null = null;

  if (id) {
    const { data, error } = await supabase
      .from("posts")
      .update(payload)
      .eq("id", id)
      .select("post_number, slug")
      .single();
    if (error) {
      if (error.code === "23505") return { error: "An article with that slug already exists. Choose a different slug." };
      if (error.code === "42501") return { error: "Only administrators can edit blog articles." };
      console.error("Could not update article:", error.code ?? "database error");
      return { error: "Could not save article. Please try again." };
    }
    saved = data;
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert(payload)
      .select("post_number, slug")
      .single();
    if (error) {
      if (error.code === "23505") return { error: "An article with that slug already exists. Choose a different slug." };
      if (error.code === "42501") return { error: "Only administrators can publish blog articles." };
      console.error("Could not create article:", error.code ?? "database error");
      return { error: "Could not create article. Please try again." };
    }
    saved = data;
  }

  revalidatePath("/", "layout");
  revalidateTag("posts", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/blog");
  if (saved) {
    revalidatePath(`/blog/${saved.post_number}`);
    revalidatePath(`/blog/${saved.post_number}/${saved.slug}`);
  }
  revalidatePath("/admin/blog");
  redirect(`/admin/blog?saved=${id ? "updated" : "created"}`);
}

export async function deletePostAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/blog");
  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const number = String(formData.get("number") ?? "").trim();
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("posts").delete().eq("id", id);

  revalidatePath("/", "layout");
  revalidateTag("posts", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/blog");
  if (number) {
    revalidatePath(`/blog/${number}`);
    if (slug) revalidatePath(`/blog/${number}/${slug}`);
  }
  revalidatePath("/admin/blog");
  redirect("/admin/blog?deleted=1");
}
