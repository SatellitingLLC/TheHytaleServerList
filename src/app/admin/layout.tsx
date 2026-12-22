import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin("/admin");
  const displayName = session.profile?.display_name || session.profile?.username || "Administrator";

  return (
    <div className="section-shell py-7 sm:py-9">
      <div className="grid items-start gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <AdminNav displayName={displayName} email={session.user.email ?? "admin"} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
