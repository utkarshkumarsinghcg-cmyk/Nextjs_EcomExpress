import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";

export default function AccessDeniedPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-white p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You do not have administrator permissions to view this area.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Return to Storefront
            </Link>
            <Link
              href="/orders"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
