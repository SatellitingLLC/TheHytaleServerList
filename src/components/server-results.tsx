import Link from "next/link";
import { SearchX } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { ServerRankCard } from "@/components/server-cards";
import { EmptyState } from "@/components/ui";
import type { ServerPublic } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

export function ServerResults({
  servers,
  count,
  page,
  perPage,
  totalPages,
  buildHref,
  label = "servers",
  emptyTitle = "No servers here yet",
  emptyDescription = "New worlds are added regularly. Try another category or use advanced search to explore the full directory.",
}: {
  servers: ServerPublic[];
  count: number;
  page: number;
  perPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
  label?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const startRank = (page - 1) * perPage + 1;
  const from = count === 0 ? 0 : startRank;
  const to = Math.min(count, page * perPage);

  if (servers.length === 0) {
    return (
      <EmptyState
        icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
        title={emptyTitle}
        description={emptyDescription}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/servers" className="btn btn-primary btn-sm rounded-xl font-bold">
              Browse all servers
            </Link>
            <Link href="/find" className="btn btn-outline btn-sm rounded-xl font-bold">
              Advanced search
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-base-content/60">
          Showing <b className="text-base-content">{from}–{to}</b> of{" "}
          <b className="text-base-content">{formatNumber(count)}</b> {label}
        </p>
        <span className="text-xs font-semibold text-base-content/45">Ranked by votes cast this month</span>
      </div>
      <div className="space-y-4">
        {servers.map((server, index) => (
          <ServerRankCard key={server.id} server={server} rank={startRank + index} />
        ))}
      </div>
      <Pagination className="mt-10" page={page} totalPages={totalPages} buildHref={buildHref} />
    </>
  );
}
