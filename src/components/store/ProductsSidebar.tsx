"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { STORE_CATEGORIES } from "@/lib/constants";

interface ProductsSidebarProps {
  brands: string[];
}

export function ProductsSidebar({ brands }: ProductsSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSort = searchParams.get("sort") ?? "newest";

  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") ?? ""
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const pushParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val && val.trim() !== "") {
        params.set(key, val.trim());
      } else {
        params.delete(key);
      }
    });
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pushParams({ search: searchInput || null });
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    pushParams({
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
  };

  const handleReset = () => {
    setSearchInput("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-24">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold uppercase tracking-wider text-slate-900">
          Browse &amp; Filter
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      <form onSubmit={handleSearch} className="space-y-2.5">
        <label
          htmlFor="sidebar-search"
          className="block text-sm font-semibold text-slate-700"
        >
          Search
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="sidebar-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Keywords..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-base font-semibold text-white hover:bg-slate-800"
          >
            Go
          </button>
        </div>
      </form>

      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Categories
        </h3>
        <ul className="mt-3 space-y-1.5 text-base">
          <li>
            <button
              type="button"
              onClick={() => pushParams({ category: null, subCategory: null })}
              className={`w-full rounded-xl px-3 py-2 text-left font-semibold transition-colors ${
                !activeCategory
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              All Categories
            </button>
          </li>
          {STORE_CATEGORIES.map((cat) => {
            const isCatSelected = activeCategory === cat.slug;
            return (
              <li key={cat.slug} className="space-y-1">
                <button
                  type="button"
                  onClick={() =>
                    pushParams({ category: cat.slug, subCategory: null })
                  }
                  className={`w-full rounded-xl px-3 py-2 text-left font-semibold transition-colors ${
                    isCatSelected && !activeSubCategory
                      ? "bg-blue-50 text-blue-700"
                      : isCatSelected
                      ? "text-blue-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat.name}
                </button>
                <ul className="ml-3 space-y-1 border-l border-slate-200 pl-3">
                  {cat.subCategories.map((sub) => {
                    const isSubSelected =
                      isCatSelected && activeSubCategory === sub.slug;
                    return (
                      <li key={sub.slug}>
                        <button
                          type="button"
                          onClick={() =>
                            pushParams({
                              category: cat.slug,
                              subCategory: sub.slug,
                            })
                          }
                          className={`w-full rounded-lg px-2.5 py-1.5 text-left text-sm font-medium transition-colors ${
                            isSubSelected
                              ? "bg-blue-50 text-blue-700"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          {sub.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <label
          htmlFor="sidebar-brand"
          className="block text-sm font-bold uppercase tracking-wider text-slate-500"
        >
          Brand
        </label>
        <select
          id="sidebar-brand"
          value={activeBrand}
          onChange={(e) => pushParams({ brand: e.target.value || null })}
          className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handlePriceApply} className="space-y-2.5">
        <span className="block text-sm font-bold uppercase tracking-wider text-slate-500">
          Price Range (₹)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Apply Price
        </button>
      </form>

      <div>
        <label
          htmlFor="sidebar-sort"
          className="block text-sm font-bold uppercase tracking-wider text-slate-500"
        >
          Sort By
        </label>
        <select
          id="sidebar-sort"
          value={activeSort}
          onChange={(e) => pushParams({ sort: e.target.value })}
          className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="border-t border-slate-100 pt-3.5">
        <Link
          href="/categories"
          className="block text-sm font-semibold text-blue-600 hover:underline"
        >
          Explore Category Directory &rarr;
        </Link>
      </div>
    </aside>
  );
}
