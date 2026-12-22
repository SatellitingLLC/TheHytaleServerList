import { AdminPageHeader } from "@/components/admin/admin-ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";

export default async function NewPostPage() {
  const session = await requireAdmin("/admin/blog/new");
  const authorName = session.profile?.display_name || session.profile?.username || "Hytale List Admin";

  return (
    <div>
      <AdminPageHeader
        title="Write an article"
        description="Publish Hytale news, patch breakdowns or community guides. Articles are authored by the admin team only."
      />
      <PostForm authorName={authorName} />
    </div>
  );
}
