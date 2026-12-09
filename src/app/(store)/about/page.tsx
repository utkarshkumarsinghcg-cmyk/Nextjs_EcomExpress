import Link from "next/link";
import { ShieldCheck, Truck, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Sparkles className="h-3.5 w-3.5" />
          About ShopEase
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Built around reliable essentials and transparent fulfillment.
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          ShopEase brings curated consumer electronics, everyday apparel, architectural home lighting, and fitness equipment together in one clean storefront. Every order ships with real-time status tracking and pay-at-door Cash on Delivery convenience.
        </p>

        <div className="grid grid-cols-1 gap-5 pt-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Truck className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 font-bold text-slate-900">
              End-to-End Order Visibility
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Follow every milestone from confirmation and courier dispatch to delivery and returns with timestamped status history.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 font-bold text-slate-900">
              Verified Customer Reviews
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Product reviews are strictly limited to customers who received a delivered order containing that item.
            </p>
          </div>
        </div>

        <div className="pt-4">
          <Link
            href="/products"
            className="inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Explore the Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
