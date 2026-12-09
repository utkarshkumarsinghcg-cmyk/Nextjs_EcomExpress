export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-14 w-64 animate-pulse rounded-xl bg-slate-200" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="aspect-[5/4] animate-pulse bg-slate-200" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="flex justify-between pt-2">
                <div className="h-6 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
