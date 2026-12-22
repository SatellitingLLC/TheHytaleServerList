import { Search } from "lucide-react";
import { SORT_OPTIONS, type ServerSort } from "@/lib/constants";
import type { DirectoryParams } from "@/lib/search-params";

export function BrowseToolbar({
  action,
  params,
  showSort = true,
  total,
  page,
  perPage,
  label = "servers",
}: {
  action: string;
  params: DirectoryParams;
  showSort?: boolean;
  total: number;
  page: number;
  perPage: number;
  label?: string;
}) {
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);

  return (
    <div className="surface-soft rounded-2xl p-3">
      <form action={action} method="get" className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {params.tags.map((tag) => (
          <input key={tag} type="hidden" name="tags" value={tag} />
        ))}
        {params.country && <input type="hidden" name="country" value={params.country} />}
        {params.version && <input type="hidden" name="version" value={params.version} />}
        {params.status && <input type="hidden" name="status" value={params.status} />}

        <label className="input input-bordered flex min-w-0 flex-1 items-center gap-2 rounded-xl">
          <Search className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          <span className="sr-only">Search servers</span>
          <input
            type="search"
            name="q"
            defaultValue={params.q}
            placeholder="Search by name, tagline or description…"
            className="grow bg-transparent text-sm outline-none"
          />
        </label>

        {showSort && (
          <label className="sm:w-56">
            <span className="sr-only">Sort by</span>
            <select
              name="sort"
              defaultValue={params.sort as ServerSort}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <button type="submit" className="btn btn-primary rounded-xl px-5 font-bold">
          {showSort ? "Update" : "Search"}
        </button>

        <p className="ml-auto shrink-0 px-1 text-xs font-semibold text-base-content/55 sm:ml-2">
          Showing <b className="text-base-content">{from}–{to}</b> of <b className="text-base-content">{total}</b> {label}
        </p>
      </form>
    </div>
  );
}
