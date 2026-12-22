function FilterPanelSkeleton() {
  return (
    <div className="@container surface rounded-3xl p-4 sm:p-6">
      <div className="skeleton-shimmer h-3 w-20 rounded-full" />
      <div className="skeleton-shimmer mt-2 h-6 w-40 rounded-lg" />
      <div className="mt-4 flex gap-2">
        <div className="skeleton-shimmer h-10 flex-1 rounded-xl" />
        <div className="skeleton-shimmer h-10 w-28 shrink-0 rounded-xl" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 @min-[760px]:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="space-y-2">
            <div className="skeleton-shimmer h-2.5 w-16 rounded-full" />
            <div className="skeleton-shimmer h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
      <div className="skeleton-shimmer mt-3 h-8 w-36 rounded-xl" />
    </div>
  );
}

function ServerCardSkeleton() {
  return (
    <div className="surface overflow-hidden rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="skeleton-shimmer h-14 w-14 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton-shimmer h-5 w-2/3 max-w-[12rem] rounded-lg" />
            <div className="skeleton-shimmer h-3 w-1/2 max-w-[10rem] rounded-full" />
            <div className="skeleton-shimmer h-9 w-full max-w-[15rem] rounded-lg" />
          </div>
        </div>
        <div className="skeleton-shimmer h-[60px] w-full max-w-[468px] rounded-lg lg:w-[468px]" />
        <div className="hidden w-32 shrink-0 space-y-2 lg:block">
          <div className="skeleton-shimmer h-3 w-full rounded-full" />
          <div className="skeleton-shimmer h-3 w-5/6 rounded-full" />
          <div className="skeleton-shimmer h-3 w-4/6 rounded-full" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-base-content/8 pt-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="skeleton-shimmer h-3.5 w-full max-w-xl rounded-full" />
          <div className="skeleton-shimmer h-3 w-2/3 max-w-md rounded-full" />
        </div>
        <div className="skeleton-shimmer h-8 w-32 rounded-xl" />
      </div>
    </div>
  );
}

/**
 * Shared loading skeleton for directory routes so filter and page navigations
 * stream a clean surface placeholder instead of a blank screen.
 */
export function DirectoryLoading() {
  const cards = [0, 1, 2, 3].map((index) => <ServerCardSkeleton key={index} />);

  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading servers…</span>
      <section className="hero-shell border-b border-base-content/10">
        <div className="section-shell pb-14 pt-8 lg:pb-16 lg:pt-10">
          <div className="skeleton-shimmer h-3 w-24 rounded-full" />
          <div className="skeleton-shimmer mt-5 h-10 w-3/4 max-w-lg rounded-xl sm:h-12" />
          <div className="skeleton-shimmer mt-5 h-4 w-full max-w-2xl rounded-full" />
          <div className="skeleton-shimmer mt-2.5 h-4 w-2/3 max-w-xl rounded-full" />
        </div>
      </section>
      <section className="section-pad !pt-8">
        <div className="section-shell">
          <div className="space-y-6">
            <FilterPanelSkeleton />
            <div className="space-y-4">{cards}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
