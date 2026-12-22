import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";
import { getPostByIdAdmin } from "@/lib/data";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin("/admin/blog");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const post = await getPostByIdAdmin(id);
  if (!post) notFound();
  const authorName = session.profile?.display_name || session.profile?.username || "Hytale List Admin";

  return (
    <div>
      <AdminPageHeader
        title="Edit article"
        description="Update the article, change its cover, adjust the publish date or move it back to drafts."
      />
      <PostForm post={post} authorName={authorName} />
    </div>
  );
}
