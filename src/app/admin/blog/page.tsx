import Link from "next/link";
import { ExternalLink, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { deletePostAction } from "@/app/actions/blog";
import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { getAllPostsAdmin } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { formatDate } from "@/lib/utils";

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin("/admin/blog");
  const sp = await searchParams;
  const saved = firstParam(sp.saved);
  const deleted = firstParam(sp.deleted);
  const posts = await getAllPostsAdmin();

  return (
    <div>
      <AdminPageHeader
        title="Blog"
        description="Articles are authored exclusively by the admin team. Player accounts can read posts but cannot create or edit them."
        actions={
          <Link href="/admin/blog/new" className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
            <PlusCircle className="h-4 w-4" aria-hidden="true" /> New article
          </Link>
        }
      />

      {saved === "created" && <AdminNotice>Article created.</AdminNotice>}
      {saved === "updated" && <AdminNotice>Article updated.</AdminNotice>}
      {deleted === "1" && <AdminNotice>Article deleted.</AdminNotice>}

      <div className="surface overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                <th>Article</th>
                <th className="hidden sm:table-cell">Category</th>
                <th className="hidden md:table-cell">Author</th>
                <th>Status</th>
                <th className="hidden lg:table-cell">Published</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="table-row-hover">
                  <td className="min-w-[15rem]">
                    <div className="flex items-center gap-3">
                      <div className="hidden h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-base-300 sm:block">
                        {post.cover_url ? (
                          <img src={post.cover_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="banner-fallback h-full w-full" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/blog/${post.post_number}/${post.slug}`} className="block max-w-[20rem] truncate font-bold hover:text-primary">
                          {post.title}
                        </Link>
                        <p className="max-w-[20rem] truncate font-mono text-[11px] text-base-content/50">/blog/{post.post_number}/{post.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">
                    <span className="chip">{post.category}</span>
                  </td>
                  <td className="hidden md:table-cell text-xs font-semibold">{post.author_name}</td>
                  <td>
                    <span className={`badge badge-sm font-bold ${post.published ? "badge-success" : "badge-warning"}`}>
                      {post.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="hidden lg:table-cell whitespace-nowrap text-xs text-base-content/60">
                    {formatDate(post.published_at)}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      {post.published && (
                        <Link href={`/blog/${post.post_number}/${post.slug}`} target="_blank" className="btn btn-ghost btn-xs btn-square rounded-lg" title="View live" aria-label={`View ${post.title}`}>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                      <Link href={`/admin/blog/${post.id}`} className="btn btn-outline btn-xs gap-1 rounded-lg font-bold">
                        <Pencil className="h-3 w-3" aria-hidden="true" /> Edit
                      </Link>
                      <form action={deletePostAction}>
                        <input type="hidden" name="id" value={post.id} />
                        <input type="hidden" name="slug" value={post.slug} />
                        <input type="hidden" name="number" value={post.post_number} />
                        <ConfirmButton
                          message={`Delete “${post.title}”? This cannot be undone.`}
                          className="btn btn-ghost btn-xs btn-square rounded-lg text-error"
                          title="Delete article"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only"> article {post.title}</span>
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-base-content/55">
                    No articles yet. Write the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
