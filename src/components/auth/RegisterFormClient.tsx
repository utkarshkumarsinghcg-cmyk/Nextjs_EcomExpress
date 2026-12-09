"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { registerAction } from "@/actions/auth.actions";
import {
  pushCartItemsToServer,
  useCartStore,
} from "@/lib/stores/cart.store";
import type { ActionResult } from "@/types";

export function RegisterFormClient({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [syncing, setSyncing] = useState(false);

  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(async (prev, formData) => {
    const res = await registerAction(prev, formData);
    if (res.success) {
      setSyncing(true);
      try {
        const localCart = useCartStore.getState().items;
        await pushCartItemsToServer(localCart, "merge");
        const updatedSession = await update();
        if (updatedSession?.user?.id) {
          useCartStore.getState().setSyncedUserId(updatedSession.user.id);
        }
      } finally {
        setSyncing(false);
      }
      router.push(callbackUrl);
      router.refresh();
    }
    return res;
  }, null);

  const busy = isPending || syncing;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-11">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Create an account
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Save your cart, track orders, and write verified reviews.
          </p>
        </div>

        <form action={formAction} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="reg-name"
              className="block text-base font-semibold text-slate-700"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-describedby={
                state?.fieldErrors?.name ? "reg-name-error" : undefined
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
              placeholder="Alex Rivera"
            />
            {state?.fieldErrors?.name && (
              <p
                id="reg-name-error"
                role="alert"
                className="mt-1.5 text-sm text-rose-600"
              >
                {state.fieldErrors.name[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-base font-semibold text-slate-700"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby={
                state?.fieldErrors?.email ? "reg-email-error" : undefined
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
              placeholder="you@example.com"
            />
            {state?.fieldErrors?.email && (
              <p
                id="reg-email-error"
                role="alert"
                className="mt-1.5 text-sm text-rose-600"
              >
                {state.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-password"
                className="block text-base font-semibold text-slate-700"
              >
                Password
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={
                  state?.fieldErrors?.password ? "reg-password-error" : undefined
                }
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
                placeholder="At least 6 chars"
              />
              {state?.fieldErrors?.password && (
                <p
                  id="reg-password-error"
                  role="alert"
                  className="mt-1.5 text-sm text-rose-600"
                >
                  {state.fieldErrors.password[0]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-base font-semibold text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-describedby={
                  state?.fieldErrors?.confirmPassword
                    ? "reg-confirm-error"
                    : undefined
                }
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none"
                placeholder="Re-enter password"
              />
              {state?.fieldErrors?.confirmPassword && (
                <p
                  id="reg-confirm-error"
                  role="alert"
                  className="mt-1.5 text-sm text-rose-600"
                >
                  {state.fieldErrors.confirmPassword[0]}
                </p>
              )}
            </div>
          </div>

          {state && !state.success && state.message && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-base font-medium text-rose-700"
            >
              {state.message}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-base font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {busy ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-base text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
