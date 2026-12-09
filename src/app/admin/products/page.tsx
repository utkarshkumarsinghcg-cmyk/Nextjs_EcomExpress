import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  STORE_CATEGORIES,
  formatCategoryLabel,
  formatPrice,
} from "@/lib/constants";
import { listProducts } from "@/lib/services/product.service";
import { AdminDeleteProductButton } from "@/components/admin/AdminDeleteProductButton";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await requireAdmin("/admin/products");
  const sp = await searchParams;
  const search = sp.search ?? "";
  const category = sp.category ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await listProducts({
    search,
    category,
    page,
    limit: 12,
    includeInactive: true,
  });

  const buildHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Products
          </h2>
          <p className="text-sm text-slate-500">
            {result.total} total products in catalog (including inactive).
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <form
        action="/admin/products"
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search by name or brand..."
            aria-label="Search products"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          name="category"
          defaultValue={category}
          aria-label="Filter by category"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {STORE_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {result.products.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No products match your search.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {result.products.map((product) => (
                <div key={product._id} className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <Image
                        src={
                          product.images[0] || "/images/placeholder-product.svg"
                        }
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.brand} &middot; {formatCategoryLabel(product.category)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        product.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-600">
                      <strong className="text-sm text-slate-900">
                        {formatPrice(product.price)}
                      </strong>{" "}
                      &middot; Stock: {product.stock}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/products/${product._id}/edit`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Edit
                      </Link>
                      <AdminDeleteProductButton
                        productId={product._id}
                        productName={product.name}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3">Rating</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.products.map((product) => (
                    <tr key={product._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <Image
                              src={
                                product.images[0] ||
                                "/images/placeholder-product.svg"
                              }
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-slate-900">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.brand}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatCategoryLabel(product.category)} /{" "}
                        {formatCategoryLabel(product.subCategory)}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            product.stock === 0
                              ? "bg-rose-100 text-rose-700"
                              : product.stock <= 5
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {product.rating > 0
                          ? `${product.rating.toFixed(1)} (${product.numReviews})`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/products/${product._id}/edit`}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </Link>
                          <AdminDeleteProductButton
                            productId={product._id}
                            productName={product.name}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Link
            href={buildHref(Math.max(1, result.page - 1))}
            aria-disabled={result.page <= 1}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              result.page <= 1
                ? "pointer-events-none border-slate-200 text-slate-400"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Previous
          </Link>
          <span className="text-xs font-medium text-slate-600">
            Page {result.page} of {result.totalPages}
          </span>
          <Link
            href={buildHref(Math.min(result.totalPages, result.page + 1))}
            aria-disabled={result.page >= result.totalPages}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              result.page >= result.totalPages
                ? "pointer-events-none border-slate-200 text-slate-400"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Next
          </Link>
        </div>
      )}
    </div>
  );
}
