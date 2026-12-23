import type { Metadata } from "next";
import { BlogArchive } from "@/components/blog-archive";
import { getAllPublishedPosts } from "@/lib/data";

export const dynamic = "force-static";
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Hytale News, Patch Notes & Guides",
  description:
    "Hytale news, game updates, server guides, and community spotlights written by The Hytale Server List team.",
};

export default async function BlogPage() {
  const posts = await getAllPublishedPosts();
  return <BlogArchive posts={posts} />;
}
