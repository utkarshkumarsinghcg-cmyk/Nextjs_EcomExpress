import Link from "next/link";
import { notFound } from "next/navigation";
import { STORE_CATEGORIES, formatCategoryLabel } from "@/lib/constants";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export function generateStaticParams() {
  const params: { slug: string[] }[] = [];
  for (const cat of STORE_CATEGORIES) {
    params.push({ slug: [cat.slug] });
    for (const sub of cat.subCategories) {
      params.push({ slug: [cat.slug, sub.slug] });
    }
  }
  return params;
}

export default async function NestedCategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  const categorySlug = slug[0]?.toLowerCase();
  const subCategorySlug = slug[1]?.toLowerCase();

  if (!categorySlug || slug.length > 2) {
    notFound();
  }

  const result = await listProducts({
    category: categorySlug,
    subCategory: subCategorySlug,
    page: 1,
    limit: 24,
  });

  const knownCategory = STORE_CATEGORIES.find((c) => c.slug === categorySlug);
  if (!knownCategory && result.total === 0) {
    notFound();
  }

  const categoryTitle = knownCategory
    ? knownCategory.name
    : formatCategoryLabel(categorySlug);
  const subTitle = subCategorySlug ? formatCategoryLabel(subCategorySlug) : null;

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-slate-900">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${categorySlug}`}
          className={subTitle ? "hover:text-slate-900" : "font-semibold text-slate-900"}
        >
          {categoryTitle}
        </Link>
        {subTitle && (
          <>
            <span>/</span>
            <span className="font-semibold text-slate-900">{subTitle}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {subTitle ? `${categoryTitle} — ${subTitle}` : categoryTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {knownCategory?.description ??
              `Browse ${categoryTitle} products available for immediate shipping.`}
          </p>
        </div>

        <Link
          href={
            subCategorySlug
              ? `/products?category=${categorySlug}&subCategory=${subCategorySlug}`
              : `/products?category=${categorySlug}`
          }
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          Filter in Full Catalog &rarr;
        </Link>
      </div>

      {knownCategory && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href={`/categories/${categorySlug}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !subCategorySlug
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            All {categoryTitle}
          </Link>
          {knownCategory.subCategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categories/${categorySlug}/${sub.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subCategorySlug === sub.slug
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {result.products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No products in this category yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Check back soon or browse our full collection.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {result.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
