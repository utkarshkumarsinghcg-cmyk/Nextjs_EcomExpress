export default function ProductDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 lg:grid-cols-2 lg:p-8">
        <div className="aspect-[5/4] animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-5">
          <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-36 animate-pulse rounded bg-slate-200" />
          <div className="h-24 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
