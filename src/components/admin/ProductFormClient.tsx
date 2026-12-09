"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import { STORE_CATEGORIES } from "@/lib/constants";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import type { ProductDTO } from "@/types";

interface ProductFormClientProps {
  product?: ProductDTO;
}

export function ProductFormClient({ product }: ProductFormClientProps) {
  const router = useRouter();
  const isEditing = Boolean(product);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          category: product.category,
          subCategory: product.subCategory,
          brand: product.brand,
          imagesText: product.images.join("\n"),
          variantsText: product.variants.join(", "),
          isActive: product.isActive,
          isFeatured: Boolean(product.isFeatured),
        }
      : {
          name: "",
          description: "",
          price: 99,
          stock: 10,
          category: STORE_CATEGORIES[0].slug,
          subCategory: STORE_CATEGORIES[0].subCategories[0].slug,
          brand: "",
          imagesText: "/images/placeholder-product.svg",
          variantsText: "Standard",
          isActive: true,
          isFeatured: false,
        },
  });

  const watchedCategory = useWatch({ control, name: "category" });
  const matchedCat = STORE_CATEGORIES.find(
    (c) => c.slug === watchedCategory?.toLowerCase()
  );

  const onSubmit = async (values: ProductFormValues) => {
    setServerError(null);
    setSuccessMsg(null);

    const boundUpdate = product
      ? updateProductAction.bind(null, product._id)
      : null;

    const result = boundUpdate
      ? await boundUpdate(values)
      : await createProductAction(values);

    if (result.success) {
      setSuccessMsg(result.message);
      router.push("/admin/products");
      router.refresh();
    } else {
      setServerError(result.message);
      if (result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, msgs]) => {
          if (msgs && msgs[0]) {
            const targetField =
              field === "images"
                ? "imagesText"
                : field === "variants"
                ? "variantsText"
                : field;
            setError(targetField as keyof ProductFormValues, {
              type: "server",
              message: msgs[0],
            });
          }
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {isEditing ? `Edit Product: ${product?.name}` : "Add New Product"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Changes immediately revalidate storefront pages.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="prod-name"
              className="block text-sm font-medium text-slate-700"
            >
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              aria-describedby={errors.name ? "prod-name-err" : undefined}
              {...register("name")}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. Studio ANC Wireless Headphones"
            />
            {errors.name && (
              <p id="prod-name-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-brand"
              className="block text-sm font-medium text-slate-700"
            >
              Brand
            </label>
            <input
              id="prod-brand"
              type="text"
              aria-describedby={errors.brand ? "prod-brand-err" : undefined}
              {...register("brand")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. Soniq"
            />
            {errors.brand && (
              <p id="prod-brand-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.brand.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-price"
                className="block text-sm font-medium text-slate-700"
              >
                Price (₹)
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="0.01"
                aria-describedby={errors.price ? "prod-price-err" : undefined}
                {...register("price", { valueAsNumber: true })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              {errors.price && (
                <p id="prod-price-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prod-stock"
                className="block text-sm font-medium text-slate-700"
              >
                Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                step="1"
                aria-describedby={errors.stock ? "prod-stock-err" : undefined}
                {...register("stock", { valueAsNumber: true })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              {errors.stock && (
                <p id="prod-stock-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.stock.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="prod-category"
              aria-describedby={errors.category ? "prod-cat-err" : undefined}
              {...register("category", {
                onChange: (e) => {
                  const nextCat = STORE_CATEGORIES.find(
                    (c) => c.slug === e.target.value
                  );
                  if (nextCat && nextCat.subCategories[0]) {
                    setValue("subCategory", nextCat.subCategories[0].slug);
                  }
                },
              })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {STORE_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p id="prod-cat-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-subCategory"
              className="block text-sm font-medium text-slate-700"
            >
              Subcategory
            </label>
            {matchedCat ? (
              <select
                id="prod-subCategory"
                aria-describedby={errors.subCategory ? "prod-sub-err" : undefined}
                {...register("subCategory")}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {matchedCat.subCategories.map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {sub.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="prod-subCategory"
                type="text"
                {...register("subCategory")}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            )}
            {errors.subCategory && (
              <p id="prod-sub-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.subCategory.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-description"
              className="block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="prod-description"
              rows={4}
              aria-describedby={errors.description ? "prod-desc-err" : undefined}
              {...register("description")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Detailed product specifications and highlights..."
            />
            {errors.description && (
              <p id="prod-desc-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-images"
              className="block text-sm font-medium text-slate-700"
            >
              Image URLs (one per line or comma-separated)
            </label>
            <textarea
              id="prod-images"
              rows={2}
              aria-describedby={errors.imagesText ? "prod-img-err" : undefined}
              {...register("imagesText")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="/images/placeholder-product.svg"
            />
            {errors.imagesText && (
              <p id="prod-img-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.imagesText.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-variants"
              className="block text-sm font-medium text-slate-700"
            >
              Variants (comma-separated)
            </label>
            <input
              id="prod-variants"
              type="text"
              aria-describedby={errors.variantsText ? "prod-var-err" : undefined}
              {...register("variantsText")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Obsidian Black, Glacier Silver"
            />
            {errors.variantsText && (
              <p id="prod-var-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.variantsText.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                {...register("isActive")}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Active (visible on storefront)
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                {...register("isFeatured")}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Featured on Home Page
            </label>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {serverError}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {successMsg}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Product"
              : "Create Product"}
          </button>
          <Link
            href="/admin/products"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
