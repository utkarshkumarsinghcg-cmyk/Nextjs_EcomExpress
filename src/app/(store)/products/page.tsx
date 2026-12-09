import Link from "next/link";
import { formatCategoryLabel } from "@/lib/constants";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const result = await listProducts({
    search: sp.search,
    category: sp.category,
    subCategory: sp.subCategory,
    brand: sp.brand,
    minPrice,
    maxPrice,
    sort: sp.sort,
    page,
    limit: 9,
  });

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (sp.search) params.set("search", sp.search);
    if (sp.category) params.set("category", sp.category);
    if (sp.subCategory) params.set("subCategory", sp.subCategory);
    if (sp.brand) params.set("brand", sp.brand);
    if (sp.minPrice) params.set("minPrice", sp.minPrice);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
    if (sp.sort) params.set("sort", sp.sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const activeFilters: string[] = [];
  if (sp.category) activeFilters.push(`Category: ${formatCategoryLabel(sp.category)}`);
  if (sp.subCategory) activeFilters.push(`Subcategory: ${formatCategoryLabel(sp.subCategory)}`);
  if (sp.brand) activeFilters.push(`Brand: ${sp.brand}`);
  if (sp.search) activeFilters.push(`Search: "${sp.search}"`);
  if (sp.minPrice || sp.maxPrice) {
    activeFilters.push(`Price: $${sp.minPrice || "0"} – $${sp.maxPrice || "∞"}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            All Products
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Showing {result.products.length} of {result.total} available items
          </p>
        </div>
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilters.map((label) => (
              <span
                key={label}
                className="rounded-full bg-blue-50 px-3.5 py-1 text-sm font-medium text-blue-700"
              >
                {label}
              </span>
            ))}
            <Link
              href="/products"
              className="text-sm font-semibold text-slate-600 underline hover:text-slate-900"
            >
              Clear all
            </Link>
          </div>
        )}
      </div>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <h2 className="text-xl font-semibold text-slate-900">
            No matching products found
          </h2>
          <p className="mt-2 text-base text-slate-500">
            Try clearing some filters or adjusting your search query.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {result.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-center gap-2.5 pt-4"
            >
              <Link
                href={buildPageHref(Math.max(1, result.page - 1))}
                aria-disabled={result.page <= 1}
                className={`rounded-xl border px-4 py-2.5 text-base font-medium ${
                  result.page <= 1
                    ? "pointer-events-none border-slate-200 text-slate-400"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Previous
              </Link>

              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <Link
                    key={pageNum}
                    href={buildPageHref(pageNum)}
                    aria-current={pageNum === result.page ? "page" : undefined}
                    className={`rounded-xl px-4 py-2.5 text-base font-semibold ${
                      pageNum === result.page
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </Link>
                )
              )}

              <Link
                href={buildPageHref(Math.min(result.totalPages, result.page + 1))}
                aria-disabled={result.page >= result.totalPages}
                className={`rounded-xl border px-4 py-2.5 text-base font-medium ${
                  result.page >= result.totalPages
                    ? "pointer-events-none border-slate-200 text-slate-400"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Next
              </Link>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
