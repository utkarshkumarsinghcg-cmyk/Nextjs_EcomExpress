import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatCategoryLabel, formatPrice } from "@/lib/constants";
import {
  getActiveProductIdsForStaticParams,
  getProductById,
  getRelatedProducts,
} from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";
import { RatingStars } from "@/components/ui/RatingStars";
import { ProductActionsClient } from "@/components/store/ProductActionsClient";
import { ProductBackButton } from "@/components/store/ProductBackButton";
import { ProductCard } from "@/components/store/ProductCard";
import { ReviewSectionClient } from "@/components/store/ReviewSectionClient";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getActiveProductIdsForStaticParams(12);
  return ids.map((id) => ({ id }));
}

async function ProductReviewsSection({ productId }: { productId: string }) {
  const reviews = await getProductReviews(productId);

  return <ReviewSectionClient productId={productId} reviews={reviews} />;
}

async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0] || "/images/placeholder-product.svg";

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ProductBackButton />
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/products" className="hover:text-slate-900">
            Products
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}`}
            className="hover:text-slate-900"
          >
            {formatCategoryLabel(product.category)}
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}/${product.subCategory}`}
            className="hover:text-slate-900"
          >
            {formatCategoryLabel(product.subCategory)}
          </Link>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
        <div className="space-y-3">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-slate-100">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              priority
              className="object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              <span>{product.brand}</span>
              <span>&middot;</span>
              <span>{formatCategoryLabel(product.subCategory)}</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 flex items-center gap-4">
              <RatingStars
                rating={product.rating}
                numReviews={product.numReviews}
                size="md"
              />
            </div>
          </div>

          <div className="border-y border-slate-100 py-5">
            <p className="text-4xl font-bold text-slate-900">
              {formatPrice(product.price)}
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Inclusive of taxes &middot; Pay with Cash on Delivery
            </p>
          </div>

          <p className="text-base leading-relaxed text-slate-600">
            {product.description}
          </p>

          <ProductActionsClient product={product} />

          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Free delivery {formatPrice(FREE_SHIPPING_THRESHOLD)}+</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Cash on Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-blue-600" />
              <span>7-day return window</span>
            </div>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        }
      >
        <ProductReviewsSection productId={product._id} />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
