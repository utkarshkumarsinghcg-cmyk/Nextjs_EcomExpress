import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STORE_CATEGORIES, formatCategoryLabel } from "@/lib/constants";
import { getProductFacets } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  let counts = new Map<string, number>();
  try {
    const facets = await getProductFacets();
    counts = new Map(facets.categories.map((c) => [c.category, c.count]));
  } catch {
    // Fallback gracefully if DB isn't reachable during build
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Shop by Category
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Browse every department and subcategory in our live catalog.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {STORE_CATEGORIES.map((category) => {
          const itemCount = counts.get(category.slug) ?? 0;
          return (
            <section
              key={category.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {category.name}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-3.5 py-1 text-sm font-semibold text-slate-600">
                    {itemCount} items
                  </span>
                </div>
                <p className="mt-2.5 text-base text-slate-600">
                  {category.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {category.subCategories.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/categories/${category.slug}/${sub.slug}`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {formatCategoryLabel(sub.slug)}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  href={`/categories/${category.slug}`}
                  className="inline-flex items-center gap-1.5 text-base font-semibold text-blue-600 hover:underline"
                >
                  Explore {category.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
