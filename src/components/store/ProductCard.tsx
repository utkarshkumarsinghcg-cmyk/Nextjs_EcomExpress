import Link from "next/link";
import Image from "next/image";
import { formatCategoryLabel, formatPrice } from "@/lib/constants";
import { RatingStars } from "@/components/ui/RatingStars";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageSrc = product.images[0] || "/images/placeholder-product.svg";
  const outOfStock = product.stock <= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="relative aspect-[5/4] overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="relative block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className="object-cover"
          />
        </Link>

        {outOfStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-2.5 py-0.5 text-xs font-medium text-white">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-medium text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-medium text-blue-600">
            {product.brand}
          </span>
          <span className="shrink-0">{formatCategoryLabel(product.subCategory)}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-base font-semibold text-slate-900 hover:text-blue-600"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <RatingStars rating={product.rating} numReviews={product.numReviews} />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(product.price)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
