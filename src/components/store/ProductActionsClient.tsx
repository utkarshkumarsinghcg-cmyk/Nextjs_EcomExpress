"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import type { ProductDTO } from "@/types";

export function ProductActionsClient({ product }: { product: ProductDTO }) {
  const { addItem } = useCartActions();
  const variants =
    product.variants && product.variants.length > 0
      ? product.variants
      : ["Standard"];

  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleDecrease = () => {
    setQuantity((q) => Math.max(1, q - 1));
  };

  const handleIncrease = () => {
    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1));
  };

  const handleAddToCart = async () => {
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/images/placeholder-product.svg",
        variant: selectedVariant,
        stock: product.stock,
        quantity,
      });
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Select Variant
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = variant === selectedVariant;
            return (
              <button
                key={variant}
                type="button"
                onClick={() => setSelectedVariant(variant)}
                aria-pressed={active}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {variant}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quantity
          </span>
          <div className="mt-2 inline-flex items-center rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={outOfStock || quantity <= 1}
              aria-label="Decrease quantity"
              className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span
              className="min-w-10 text-center text-sm font-semibold text-slate-900"
              aria-live="polite"
            >
              {outOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrease}
              disabled={outOfStock || quantity >= product.stock}
              aria-label="Increase quantity"
              className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="pt-5 text-sm">
          {outOfStock ? (
            <span className="font-semibold text-rose-600">
              Currently out of stock
            </span>
          ) : (
            <span className="font-medium text-emerald-700">
              {product.stock} in stock &middot; Ready to ship
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || adding}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock
                ? "Out of Stock"
                : adding
                ? "Adding..."
                : "Add to Cart"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
