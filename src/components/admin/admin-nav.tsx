"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  PlusCircle,
  Server,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/servers", label: "Servers", icon: Server, exact: false },
  { href: "/admin/blog", label: "Blog", icon: FileText, exact: false },
  { href: "/admin/media", label: "Media", icon: ImageIcon, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
];

export function AdminNav({ displayName, email }: { displayName: string; email: string }) {
  const pathname = usePathname();

  return (
    <aside className="surface rounded-3xl p-3 lg:sticky lg:top-28">
      <div className="hidden items-center gap-3 px-2 pb-3 pt-2 lg:flex">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary font-display text-sm font-extrabold text-primary-content">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold">{displayName}</p>
          <p className="truncate text-[11px] text-base-content/50">{email}</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="thin-scroll flex gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors",
                active
                  ? "bg-primary text-primary-content shadow-[0_10px_22px_-14px_var(--color-primary)]"
                  : "text-base-content/65 hover:bg-base-content/6 hover:text-base-content",
              )}
            >
              <link.icon className="h-4 w-4" aria-hidden="true" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-3 hidden space-y-1.5 border-t border-base-content/10 pt-3 lg:block">
        <Link href="/admin/servers/new" className="btn btn-primary btn-sm w-full rounded-xl gap-1.5 font-bold">
          <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add server
        </Link>
        <Link href="/" className="btn btn-ghost btn-sm w-full rounded-xl gap-1.5 font-bold text-base-content/65">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> View site
        </Link>
      </div>
    </aside>
  );
}
