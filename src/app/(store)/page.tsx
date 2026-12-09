import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import {
  FREE_SHIPPING_THRESHOLD,
  STORE_CATEGORIES,
  formatPrice,
} from "@/lib/constants";
import { getFeaturedProducts, getNewArrivals } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredProducts, newArrivals] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(8),
  ]);

  return (
    <div className="space-y-12 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Simple, everyday shopping with Cash on Delivery.
            </h1>
            <p className="text-base text-slate-600">
              Browse electronics, fashion, home essentials, and fitness gear at transparent Indian Rupee prices.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 text-sm text-slate-600 sm:grid-cols-3">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Free delivery on orders {formatPrice(FREE_SHIPPING_THRESHOLD)}+</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Cash on Delivery available</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 shrink-0 text-blue-600" />
              <span>7-day easy returns</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Categories
          </h2>
          <Link
            href="/categories"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-300"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {category.name}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Featured Products
          </h2>
          <Link
            href="/products?sort=rating"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Top rated &rarr;
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">
            New Arrivals
          </h2>
          <Link
            href="/products"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Shop all &rarr;
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
