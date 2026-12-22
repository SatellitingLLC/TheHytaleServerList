import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function buildPages(current: number, total: number): (number | "ellipsis-l" | "ellipsis-r")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "ellipsis-l" | "ellipsis-r")[] = [1];
  if (current > 3) pages.push("ellipsis-l");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (current < total - 2) pages.push("ellipsis-r");
  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  buildHref,
  className,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);

  return (
    <nav aria-label="Pagination" className={cn("flex flex-col items-center gap-3", className)}>
      <div className="join surface-soft overflow-hidden rounded-2xl">
        {page > 1 ? (
          <Link href={buildHref(page - 1)} className="btn btn-ghost join-item btn-sm gap-1 rounded-none px-3 font-bold" aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
          </Link>
        ) : (
          <span className="btn btn-ghost join-item btn-sm pointer-events-none gap-1 rounded-none px-3 font-bold opacity-35">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
          </span>
        )}
        {pages.map((entry) =>
          typeof entry === "number" ? (
            <Link
              key={entry}
              href={buildHref(entry)}
              aria-current={entry === page ? "page" : undefined}
              className={cn(
                "btn join-item btn-sm min-w-9 rounded-none border-0 font-bold",
                entry === page ? "btn-primary" : "btn-ghost",
              )}
            >
              {entry}
            </Link>
          ) : (
            <span key={entry} className="btn btn-ghost join-item btn-sm pointer-events-none min-w-7 rounded-none border-0 opacity-50">
              …
            </span>
          ),
        )}
        {page < totalPages ? (
          <Link href={buildHref(page + 1)} className="btn btn-ghost join-item btn-sm gap-1 rounded-none px-3 font-bold" aria-label="Next page">
            Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="btn btn-ghost join-item btn-sm pointer-events-none gap-1 rounded-none px-3 font-bold opacity-35">
            Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="text-xs font-semibold text-base-content/50">
        Page {page} of {totalPages}
      </p>
    </nav>
  );
}
