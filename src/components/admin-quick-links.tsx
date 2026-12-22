"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

/** Client-side admin link so pages that include it stay statically prerenderable. */
export function AdminMediaManageLink() {
  const { session } = useAuth();
  if (!session?.isAdmin) return null;

  return (
    <Link href="/admin/media" className="btn btn-outline btn-sm ml-2 rounded-xl gap-1.5 font-bold">
      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Manage
    </Link>
  );
}

/** Client-side edit shortcut for admin users on statically rendered articles. */
export function AdminPostEditLink({ postId }: { postId: string }) {
  const { session } = useAuth();
  if (!session?.isAdmin) return null;

  return (
    <Link href={`/admin/blog/${postId}`} className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit article
    </Link>
  );
}
