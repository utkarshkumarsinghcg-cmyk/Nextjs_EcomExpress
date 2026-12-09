"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, Lock, ShieldCheck } from "lucide-react";
import { placeOrderAction } from "@/actions/order.actions";
import { calculateShippingFee, formatPrice } from "@/lib/constants";
import {
  checkoutSchema,
  type CheckoutFormInput,
} from "@/lib/validations/checkout.schema";
import type { CartItemDTO } from "@/types";

interface CheckoutFormClientProps {
  items: CartItemDTO[];
  defaultName: string;
}

export function CheckoutFormClient({
  items,
  defaultName,
}: CheckoutFormClientProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const onSubmit = async (values: CheckoutFormInput) => {
    setServerError(null);
    const result = await placeOrderAction(values);
    if (result && !result.success) {
      setServerError(result.message);
      if (result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, msgs]) => {
          if (msgs && msgs[0]) {
            setError(field as keyof CheckoutFormInput, {
              type: "server",
              message: msgs[0],
            });
          }
        });
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h2 className="text-lg font-bold text-slate-900">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
      >
        <div>
          <h2 className="text-xl font-bold text-slate-900">Shipping Address</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your delivery details. Totals and inventory are verified on the server.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="block text-base font-semibold text-slate-700"
            >
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              autoComplete="name"
              aria-describedby={errors.fullName ? "fullName-err" : undefined}
              {...register("fullName")}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.fullName && (
              <p id="fullName-err" role="alert" className="mt-1 text-sm text-rose-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-base font-semibold text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 555 0192"
              aria-describedby={errors.phone ? "phone-err" : undefined}
              {...register("phone")}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.phone && (
              <p id="phone-err" role="alert" className="mt-1 text-sm text-rose-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-address"
            className="block text-base font-semibold text-slate-700"
          >
            Address Line
          </label>
          <input
            id="checkout-address"
            type="text"
            autoComplete="street-address"
            placeholder="742 Evergreen Terrace, Apt 4B"
            aria-describedby={errors.addressLine ? "address-err" : undefined}
            {...register("addressLine")}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
          />
          {errors.addressLine && (
            <p id="address-err" role="alert" className="mt-1 text-sm text-rose-600">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-base font-semibold text-slate-700"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              autoComplete="address-level2"
              aria-describedby={errors.city ? "city-err" : undefined}
              {...register("city")}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.city && (
              <p id="city-err" role="alert" className="mt-1 text-sm text-rose-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-base font-semibold text-slate-700"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              autoComplete="address-level1"
              aria-describedby={errors.state ? "state-err" : undefined}
              {...register("state")}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.state && (
              <p id="state-err" role="alert" className="mt-1 text-sm text-rose-600">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-base font-semibold text-slate-700"
            >
              Pincode / Postal Code
            </label>
            <input
              id="checkout-pincode"
              type="text"
              autoComplete="postal-code"
              aria-describedby={errors.pincode ? "pincode-err" : undefined}
              {...register("pincode")}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.pincode && (
              <p id="pincode-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-3">
            <Banknote className="h-5 w-5 text-emerald-700" />
            <div>
              <p className="text-sm font-bold text-emerald-900">
                Payment Method: Cash on Delivery (COD)
              </p>
              <p className="text-xs text-emerald-700">
                Pay in cash when your order arrives at your doorstep.
              </p>
            </div>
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          <Lock className="h-4 w-4" />
          {isSubmitting ? "Placing Order..." : `Place Order (${formatPrice(total)})`}
        </button>
      </form>

      <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li
              key={`${item.productId}::${item.variant}`}
              className="flex items-center gap-3 py-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={item.image || "/images/placeholder-product.svg"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-semibold text-slate-900">
              {formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-semibold text-slate-900">
              {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <dt>Total (COD)</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
          <span>Stock and final pricing are confirmed securely on submission.</span>
        </div>
      </aside>
    </div>
  );
}
